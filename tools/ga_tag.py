#!/usr/bin/env python3
"""公開頁に /assets/ga.js の1行を入れる・外す・数える。標準ライブラリだけ。何度実行しても同じ結果。

  python3 tools/ga_tag.py            入れる（全体）
  python3 tools/ga_tag.py hp fukuoka 入れる（フォルダを選ぶ）
  python3 tools/ga_tag.py --check    入っていない頁を数えるだけ（在れば終了コード1）
  python3 tools/ga_tag.py --remove   外す

対象は、Cloudflare の統計の行が在る頁。その行の直前に入れる。
外部との通信を絞った頁（CSP）と、「解析は使わない」と書いた説明の頁には入れない。
"""
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
TAG='<script defer src="/assets/ga.js"></script>'
MARK='static.cloudflareinsights.com/beacon.min.js'
SKIP=('social-api/','neko-habit/privacy/','neko-habit/android/privacy/')
def target(rel,s):return MARK in s and 'Content-Security-Policy' not in s and not rel.startswith(SKIP)
def main():
    args=[a for a in sys.argv[1:] if not a.startswith('--')];check='--check' in sys.argv;remove='--remove' in sys.argv
    files=sorted({f for r in (args or ['.']) for f in (ROOT/r).rglob('*.html') if '.git' not in f.parts})
    done=have=skip=0;missing=[]
    for f in files:
        rel=f.relative_to(ROOT).as_posix();s=f.read_bytes().decode('utf-8')
        if remove:
            if TAG in s:f.write_bytes(s.replace(TAG+'\n','').replace(TAG,'').encode());done+=1
            continue
        if not target(rel,s):skip+=1;continue
        if TAG in s:have+=1;continue
        if check:missing.append(rel);continue
        i=s.rfind('<script',0,s.index(MARK));assert i>=0,rel
        f.write_bytes((s[:i]+TAG+'\n'+s[i:]).encode());done+=1
    print(f'変更 {done}・入っている {have}・対象外 {skip}・未 {len(missing)}')
    for m in missing[:20]:print(' ',m)
    return 1 if missing else 0
if __name__=='__main__':sys.exit(main())
