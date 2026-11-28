# Content generator

These scripts wrote the JSON in `content/`. The JSON is the source of truth: edit it directly.

Only run these to rebuild everything from scratch. **They overwrite `content/` completely, including any hand edits.**

```
python3 core2.py && python3 rooms_a.py && python3 rooms_b.py && python3 rooms_c.py \
  && python3 post.py && python3 art_pass.py && python3 post2.py
python3 validate.py   # every item, room, skill and death referenced exists
python3 audit.py      # flags/timers/counters that are checked but never set, unreachable items, hidden hotspots
```

`validate.py` and `audit.py` are also useful after hand edits.
