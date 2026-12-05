# Portable operating systems: math-coach

Windows: use Python 3.11+ (`python` or `py -3`); shell wrappers use cmd or PowerShell.
macOS: use Python 3.13+ (`python3`) with POSIX sh; configuration and state use Library/Application Support where declared.
Linux: use Python 3.11+ (`python3`) with POSIX sh; configuration/state follow XDG directories where declared.

Locate scripts relative to this installed Skill. Quote paths containing spaces or non-ASCII characters. Keep configuration, databases, caches and reports outside Skill directories. Use explicit configuration and state paths for reproducible deployments.

Do not assume a drive letter, developer knowledge root, WSL distribution, local MCP name, browser, package manager or graphical desktop. Detect available optional tools. On Windows, a selected WSL computation route requires a real user-selected distribution. On Linux/macOS use native local engines; never call WSL. Mathematica MCP must be discovered live; Sage and primecount remain receiver-provided optional backends.

Knowledge-root setup records receiver choices and never indexes or registers real data automatically. Python entrypoints are canonical; `.ps1` helpers are Windows conveniences. GUI operations can use `--no-browser` or produce local output for manual opening. Local HTTP services remain loopback-only.

Math Coach's Windows + DSH compatibility layer activates only on its declared trusted runtime. Its ordinary coaching policy and Python Harness are portable; no DSH support is inferred for another OS. Math Coach uses an external database and OS-specific state directory.

Research stores use native Windows locks or POSIX flock. Publication uses Windows rename, Linux renameat2(RENAME_NOREPLACE), or Darwin renamex_np(RENAME_EXCL); an unavailable primitive fails closed. Windows entrance share denial is stronger than POSIX advisory locks: on POSIX, close unrelated editors before publication. Hash conflicts stop and retain the prior file in a backup; no conflicting destination is overwritten. Use ordinary local filesystems; network filesystems with unknown lock/atomicity semantics are unverified. Archive supervisors use Windows process creation times, Linux procfs or Darwin libproc, and retain unknown process states rather than guessing ownership.

Installation results and functional assertions are recorded by the suite test receipt. They do not certify optional scientific software or every research/coaching operation.
