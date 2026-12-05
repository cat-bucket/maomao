param(
    [string]$Json,
    [string]$JsonBase64
)

# Windows+DSH local algebra check. All parsing is data-only; no expression is executed.
$ErrorActionPreference = 'Stop'
if (-not [string]::IsNullOrEmpty($JsonBase64)) {
    try {
        if ($JsonBase64.Length -gt 87384) { throw 'input_limit' }
        $Json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($JsonBase64))
    } catch {
        '{"error":"checker_unavailable"}'
        exit 2
    }
}
if ([string]::IsNullOrWhiteSpace($Json)) {
    '{"error":"checker_unavailable"}'
    exit 2
}

# The DSH pwsh tool can be hosted by Windows PowerShell 5.1 even when PS7 is
# installed. The bounded C# checker needs the PS7 compiler and runtime.
if ($PSVersionTable.PSVersion.Major -lt 7) {
    # Base64 must fit the Windows process-command-line bound before relaunch.
    if ([Text.Encoding]::UTF8.GetByteCount($Json) -gt 16000) {
        '{"error":"checker_unavailable"}'
        exit 2
    }
    $candidates = @()
    if (-not [string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) {
        $candidates += (Join-Path $env:LOCALAPPDATA 'Microsoft\PowerShell\7\pwsh.exe')
    }
    if (-not [string]::IsNullOrWhiteSpace($env:ProgramFiles)) {
        $candidates += (Join-Path $env:ProgramFiles 'PowerShell\7\pwsh.exe')
    }
    $ps7Path = $candidates | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } |
        Select-Object -First 1
    if ([string]::IsNullOrWhiteSpace($ps7Path)) {
        $found = Get-Command -Name 'pwsh.exe' -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1
        if ($null -ne $found) { $ps7Path = $found.Source }
    }
    if ([string]::IsNullOrWhiteSpace($ps7Path) -or
        (Get-Item -LiteralPath $ps7Path).VersionInfo.ProductMajorPart -lt 7) {
        '{"error":"checker_unavailable"}'
        exit 2
    }
    $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($Json))
    & $ps7Path -NoProfile -File $PSCommandPath -JsonBase64 $encoded
    exit $LASTEXITCODE
}

$source = @'
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Numerics;

public static class RationalIdentityChecker {
    const int MaxLength = 800, MaxTokens = 120, MaxTerms = 512, MaxPower = 8, MaxSymbols = 8;
    sealed class Unsupported : Exception { public Unsupported(string code) : base(code) {} }
    readonly struct Q {
        public readonly BigInteger N, D;
        public Q(BigInteger n, BigInteger d) {
            if (d.IsZero) throw new Unsupported("zero_denominator");
            if (d.Sign < 0) { n = -n; d = -d; }
            var g = BigInteger.GreatestCommonDivisor(BigInteger.Abs(n), d);
            N = n / g; D = d / g;
            if (BigInteger.Abs(N).ToByteArray(true, true).Length > 512 ||
                D.ToByteArray(true, true).Length > 512) throw new Unsupported("complexity_limit");
        }
        public static Q operator +(Q a, Q b) => new Q(a.N*b.D+b.N*a.D,a.D*b.D);
        public static Q operator *(Q a, Q b) => new Q(a.N*b.N,a.D*b.D);
        public static Q operator -(Q a) => new Q(-a.N,a.D);
    }
    sealed class P {
        public readonly Dictionary<string,Q> Terms = new Dictionary<string,Q>(StringComparer.Ordinal);
        public readonly int Width;
        public P(int width) { Width=width; }
        public static P C(int width, BigInteger n) {
            var p=new P(width);
            if (!n.IsZero) p.Terms[string.Join(",",new int[width])]=new Q(n,BigInteger.One);
            return p;
        }
        public static P V(int width,int index) {
            var p=new P(width); var e=new int[width]; e[index]=1;
            p.Terms[string.Join(",",e)]=new Q(BigInteger.One,BigInteger.One); return p;
        }
        public static P Add(P a,P b) {
            var p=new P(a.Width);
            foreach(var kv in a.Terms) p.Terms[kv.Key]=kv.Value;
            foreach(var kv in b.Terms) {
                var v=p.Terms.TryGetValue(kv.Key,out var old)?old+kv.Value:kv.Value;
                if(v.N.IsZero) p.Terms.Remove(kv.Key); else p.Terms[kv.Key]=v;
            }
            if(p.Terms.Count>MaxTerms) throw new Unsupported("complexity_limit");
            return p;
        }
        public static P Neg(P a) {
            var p=new P(a.Width);
            foreach(var kv in a.Terms) p.Terms[kv.Key]=-kv.Value;
            return p;
        }
        public static P Mul(P a,P b) {
            var p=new P(a.Width);
            if((long)a.Terms.Count*b.Terms.Count>MaxTerms*8) throw new Unsupported("complexity_limit");
            foreach(var x in a.Terms) foreach(var y in b.Terms) {
                var ex=x.Key.Length==0?Array.Empty<int>():Array.ConvertAll(x.Key.Split(','),int.Parse);
                var ey=y.Key.Length==0?Array.Empty<int>():Array.ConvertAll(y.Key.Split(','),int.Parse);
                for(int i=0;i<ex.Length;i++) ex[i]+=ey[i];
                var key=string.Join(",",ex); var v=x.Value*y.Value;
                if(p.Terms.TryGetValue(key,out var old)) v=old+v;
                if(v.N.IsZero) p.Terms.Remove(key); else p.Terms[key]=v;
                if(p.Terms.Count>MaxTerms) throw new Unsupported("complexity_limit");
            }
            return p;
        }
    }
    readonly struct R {
        public readonly P N,D;
        public R(P n,P d) { if(d.Terms.Count==0) throw new Unsupported("zero_denominator"); N=n;D=d; }
        public static R C(int width,BigInteger n)=>new R(P.C(width,n),P.C(width,BigInteger.One));
        public static R V(int width,int index)=>new R(P.V(width,index),P.C(width,BigInteger.One));
        public static R Add(R a,R b)=>new R(P.Add(P.Mul(a.N,b.D),P.Mul(b.N,a.D)),P.Mul(a.D,b.D));
        public static R Neg(R a)=>new R(P.Neg(a.N),a.D);
        public static R Mul(R a,R b)=>new R(P.Mul(a.N,b.N),P.Mul(a.D,b.D));
        public static R Div(R a,R b) {
            if(b.N.Terms.Count==0) throw new Unsupported("zero_denominator");
            return new R(P.Mul(a.N,b.D),P.Mul(a.D,b.N));
        }
        public static R Pow(R a,int e,int width) {
            if(Math.Abs(e)>MaxPower) throw new Unsupported("power_limit");
            if(e==0 && a.N.Terms.Count==0) throw new Unsupported("zero_to_zero");
            if(e<0) { if(a.N.Terms.Count==0) throw new Unsupported("zero_denominator"); a=new R(a.D,a.N); e=-e; }
            var r=C(width,BigInteger.One);
            for(int i=0;i<e;i++) r=Mul(r,a);
            return r;
        }
    }
    readonly struct T {
        public readonly string K,S;
        public T(string k,string s) { K=k;S=s; }
    }
    static List<T> Lex(string s) {
        if(s==null || s.Length==0 || s.Length>MaxLength) throw new Unsupported("input_limit");
        var t=new List<T>();
        for(int i=0;i<s.Length;) {
            char c=s[i];
            if(char.IsWhiteSpace(c)) { i++;continue; }
            if(c>='0'&&c<='9') {
                int j=i+1;while(j<s.Length&&s[j]>='0'&&s[j]<='9')j++;
                t.Add(new T("int",s.Substring(i,j-i)));i=j;
            } else if((c>='A'&&c<='Z')||(c>='a'&&c<='z')) {
                int j=i+1;while(j<s.Length&&((s[j]>='A'&&s[j]<='Z')||(s[j]>='a'&&s[j]<='z')||(s[j]>='0'&&s[j]<='9')||s[j]=='_'))j++;
                t.Add(new T("name",s.Substring(i,j-i)));i=j;
            } else if(c=='*'&&i+1<s.Length&&s[i+1]=='*') { t.Add(new T("^","^"));i+=2; }
            else if("+-*/^()".IndexOf(c)>=0) { t.Add(new T(c.ToString(),c.ToString()));i++; }
            else throw new Unsupported("syntax");
            if(t.Count>MaxTokens) throw new Unsupported("complexity_limit");
        }
        t.Add(new T("end",""));return t;
    }
    sealed class Parser {
        readonly List<T> t; readonly Dictionary<string,int> symbols;int i;
        public Parser(List<T> tokens,Dictionary<string,int> names) { t=tokens;symbols=names; }
        T Cur=>t[i];
        bool Eat(string k) { if(Cur.K!=k)return false;i++;return true; }
        public R All() { var r=Add();if(Cur.K!="end")throw new Unsupported("syntax");return r; }
        R Add() {
            var r=Mul();
            while(Cur.K=="+"||Cur.K=="-") { string op=Cur.K;i++;var b=Mul();r=R.Add(r,op=="+"?b:R.Neg(b)); }
            return r;
        }
        R Mul() {
            var r=Unary();
            while(Cur.K=="*"||Cur.K=="/") { string op=Cur.K;i++;var b=Unary();r=op=="*"?R.Mul(r,b):R.Div(r,b); }
            return r;
        }
        R Unary() {
            if(Eat("+"))return Unary();
            if(Eat("-"))return R.Neg(Unary());
            return Power();
        }
        R Power() {
            var r=Primary();
            if(Eat("^")) {
                int sign=1;if(Eat("-"))sign=-1;else Eat("+");
                if(Cur.K!="int"||Cur.S.Length>2)throw new Unsupported("power_limit");
                int e=int.Parse(Cur.S,CultureInfo.InvariantCulture)*sign;i++;
                r=R.Pow(r,e,symbols.Count);
            }
            return r;
        }
        R Primary() {
            if(Eat("(")) { var r=Add();if(!Eat(")"))throw new Unsupported("syntax");return r; }
            if(Cur.K=="int") {
                if(Cur.S.Length>1300)throw new Unsupported("complexity_limit");
                var n=BigInteger.Parse(Cur.S,CultureInfo.InvariantCulture);i++;
                return R.C(symbols.Count,n);
            }
            if(Cur.K=="name") {var name=Cur.S;i++;return R.V(symbols.Count,symbols[name]);}
            throw new Unsupported("syntax");
        }
    }
    public static string Check(string left,string right) {
        try {
            var a=Lex(left);var b=Lex(right);
            var names=a.Concat(b).Where(x=>x.K=="name").Select(x=>x.S).Distinct(StringComparer.Ordinal).OrderBy(x=>x,StringComparer.Ordinal).ToArray();
            if(names.Length>MaxSymbols)throw new Unsupported("symbol_limit");
            var map=new Dictionary<string,int>(StringComparer.Ordinal);
            for(int i=0;i<names.Length;i++)map[names[i]]=i;
            var x=new Parser(a,map).All();var y=new Parser(b,map).All();
            var difference=P.Add(P.Mul(x.N,y.D),P.Neg(P.Mul(y.N,x.D)));
            return difference.Terms.Count==0?"identity":"not_identity";
        } catch(Unsupported e) {return "unsupported:"+e.Message;}
          catch(Exception) {return "unsupported:internal";}
    }
}
'@

try {
    if ([Text.Encoding]::UTF8.GetByteCount($Json) -gt 65536) { throw 'input_limit' }
    if (-not ('RationalIdentityChecker' -as [type])) {
        Add-Type -TypeDefinition $source -ErrorAction Stop
    }
    $payload = ConvertFrom-Json -InputObject $Json -AsHashtable -ErrorAction Stop
    if ($payload -isnot [hashtable] -or $payload.Count -ne 1 -or -not $payload.ContainsKey('checks') -or
        $payload.checks -isnot [array] -or $payload.checks.Count -lt 1 -or $payload.checks.Count -gt 10) {
        throw 'check_shape'
    }
    $results = @()
    foreach ($item in $payload.checks) {
        if ($item -isnot [hashtable] -or $item.Count -ne 2 -or
            -not $item.ContainsKey('lhs') -or -not $item.ContainsKey('rhs') -or
            $item.lhs -isnot [string] -or $item.rhs -isnot [string]) {
            $results += 'unsupported:check_shape'
            continue
        }
        $results += [RationalIdentityChecker]::Check($item.lhs, $item.rhs)
    }
    [pscustomobject]@{
        results = $results
        scope = 'rational_identity_on_common_domain'
    } | ConvertTo-Json -Compress -Depth 4
} catch {
    '{"error":"checker_unavailable"}'
    exit 2
}
