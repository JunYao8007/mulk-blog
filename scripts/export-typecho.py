#!/usr/bin/env python3
"""从 Typecho 数据库备份导出文章 Markdown。

用法：
    python3 scripts/export-typecho.py /path/to/laomuzhu.sql
"""

import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "src" / "content" / "posts"


def parse_values(sql: str, table: str):
    """解析单条 INSERT INTO `table` VALUES (...),(...); 中的行元组。"""
    m = re.search(r"INSERT INTO `" + re.escape(table) + r"` VALUES (.*?);\s*\n", sql, re.S)
    if not m:
        return []
    s = m.group(1)
    rows, row, field = [], [], []
    i, n = 0, len(s)
    in_str = False
    depth = 0
    while i < n:
        c = s[i]
        if in_str:
            if c == "\\" and i + 1 < n:
                nxt = s[i + 1]
                mapping = {"n": "\n", "r": "\r", "t": "\t", "0": "\0", "Z": "\x1a", "'": "'", '"': '"', "\\": "\\"}
                field.append(mapping.get(nxt, nxt))
                i += 2
                continue
            if c == "'":
                in_str = False
                i += 1
                continue
            field.append(c)
            i += 1
            continue
        if c == "'":
            in_str = True
            i += 1
            continue
        if c == "(":
            depth += 1
            if depth == 1:
                row = []
                field = []
            i += 1
            continue
        if c == ")":
            depth -= 1
            if depth == 0:
                row.append("".join(field))
                rows.append(row)
            else:
                row.append("".join(field))
                field = []
            i += 1
            continue
        if c == "," and depth == 1:
            row.append("".join(field))
            field = []
            i += 1
            continue
        field.append(c)
        i += 1
    return rows


def main():
    sql_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/mulk.sql")
    sql = sql_path.read_text(encoding="utf-8")

    contents = parse_values(sql, "laomuzhu_contents")
    # 列顺序：cid,title,slug,created,modified,text,order,authorId,template,type,status,password,commentsNum,allowComment,allowPing,allowFeed,parent,views
    idx = {name: i for i, name in enumerate([
        "cid", "title", "slug", "created", "modified", "text", "order", "authorId",
        "template", "type", "status", "password", "commentsNum", "allowComment",
        "allowPing", "allowFeed", "parent", "views",
    ])}

    CONTENT_DIR.mkdir(parents=True, exist_ok=True)
    posts = []
    for row in contents:
        if row[idx["type"]] != "post" or row[idx["status"]] != "publish":
            continue
        cid = row[idx["cid"]]
        title = row[idx["title"]]
        created = int(row[idx["created"]])
        text = row[idx["text"]]
        is_markdown = text.startswith("<!--markdown-->")
        if is_markdown:
            text = text[len("<!--markdown-->"):]
        text = text.replace("\r\n", "\n").strip()
        # 老文章以 HTML 存储：<br> 转成 Markdown 硬换行，避免被折叠为空格
        if not is_markdown:
            text = re.sub(r"<br\s*/?>", "  \n", text, flags=re.I)
        # 图片改走本地静态目录，保持 /usr/uploads/... 路径不变
        text = re.sub(r"https?://(?:mulk\.cn|laomuzhu\.cn)(/usr/uploads/)", r"\1", text)
        date = datetime.datetime.fromtimestamp(created, datetime.timezone(datetime.timedelta(hours=8)))
        fm = {
            "cid": int(cid),
            "title": title,
            "date": date.strftime("%Y-%m-%d %H:%M:%S"),
            "views": int(row[idx["views"]] or 0),
            "slug": row[idx["slug"]] or "",
        }
        head = "\n".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in fm.items())
        (CONTENT_DIR / f"{cid}.md").write_text(f"---\n{head}\n---\n\n{text}\n", encoding="utf-8")
        posts.append({"cid": int(cid), "title": title, "date": date.strftime("%Y-%m-%d")})

    print(f"导出文章 {len(posts)} 篇")
    for p in posts:
        print(f"  /{p['cid']}.html  {p['date']}  {p['title']}")


if __name__ == "__main__":
    main()
