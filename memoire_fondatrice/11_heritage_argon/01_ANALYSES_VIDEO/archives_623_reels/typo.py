import io, re
p = r'C:/Users/SaidiFamily/Desktop/kamicastle-site/source/docs/BETA_INSPIRATION.md'
t = io.open(p, encoding='utf-8').read()

# 1) check averages
for m in re.finditer(r'^\| (\d+ \| )?(I\d\d)[^|]*\|[^\n]*$', t, re.M):
    cells = [c.strip() for c in m.group(0).strip('|').split('|')]
    nums = None
    if len(cells) >= 8 and cells[3].isdigit():  # top 12 table
        e, u, f = int(cells[3]), int(cells[4]), int(cells[5]); moy = cells[6]
        nums = (e, u, f, moy)
    else:
        for i, c in enumerate(cells):
            mm = re.fullmatch(r'(\d+) / (\d+) / (\d+)', c)
            if mm:
                nums = (int(mm.group(1)), int(mm.group(2)), int(mm.group(3)), cells[i - 1])
    if nums:
        calc = f"{(nums[0]+nums[1]+nums[2])/3:.1f}".replace('.', ',')
        if calc != nums[3]:
            print('AVG MISMATCH', m.group(2), nums, calc)

# 2) French spacing outside code
out = []
in_fence = False
for line in t.split('\n'):
    if line.startswith('```'):
        in_fence = not in_fence
        out.append(line); continue
    if in_fence:
        out.append(line); continue
    parts = re.split(r'(`[^`]*`|https?://\S+)', line)
    for i in range(0, len(parts), 2):
        s = parts[i]
        s = re.sub(r' ([;!?])', '\u202f\\1', s)
        s = re.sub(r' :(?=\s|$)', '\u00a0:', s)
        s = s.replace('« ', '«\u00a0').replace(' »', '\u00a0»')
        s = re.sub(r'(\d) %', '\\1\u00a0%', s)
        parts[i] = s
    out.append(''.join(parts))
t2 = '\n'.join(out)
print('changed chars', sum(1 for a, b in zip(t, t2) if a != b))
io.open(p, 'w', encoding='utf-8', newline='').write(t2)
