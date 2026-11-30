---@diagnostic disable: undefined-global, need-check-nil
-- Export an Aseprite sprite as a letter pack's files (am-pets `LetterPack`):
--   aseprite -b pet.aseprite --script-param out=<pack folder> --script export-pack.lua
-- The canvas is one size's pixel box (big 48x34, medium 34x24, small 24x18, tiny 16x12, mini 12x4, glyph 6x2; or
-- --script-param size=<name>). Each tag named after a mood (idle, working, waiting, failed) becomes that mood's
-- poses: frame k of tag "idle" is the pose "idle-k", held for its frame duration in ticks of 250 ms. Other tags are
-- exported as poses too, for the pack file to use. Every colour gets a palette letter; the letters already in
-- <out>/pack.toml and <out>/export.toml are kept (a colour the pack file names keeps its letter, so its motions
-- apply), so the sizes exported one by one share one palette. Writes <size>_<pose>.txt and
-- export.toml (the palette and the moods); the pack file (pack.toml: the name, the motions) is the author's.

local BOXES = {
  { "big", 48, 34 }, { "medium", 34, 24 }, { "small", 24, 18 },
  { "tiny", 16, 12 }, { "mini", 12, 4 }, { "glyph", 6, 2 },
}
local MOODS = { idle = true, working = true, waiting = true, failed = true }
local MOOD_ORDER = { "idle", "working", "waiting", "failed" }
local LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
local TICK = 0.25

local function fail(msg)
  io.stderr:write("export-pack: " .. msg .. "\n")
  error(msg)
end

local spr = app.activeSprite
if not spr then fail("no sprite: run aseprite -b <file> --script export-pack.lua") end
local out = app.params["out"]
if not out or out == "" then fail("say where: --script-param out=<folder>") end

local size = app.params["size"]
if not size or size == "" then
  for _, b in ipairs(BOXES) do
    if spr.width == b[2] and spr.height == b[3] then size = b[1] end
  end
  if not size then
    fail(("the canvas %dx%d is no size's box"):format(spr.width, spr.height))
  end
end

-- the palette so far: letter -> "rrggbb", in order
local palette, order, used = {}, {}, {}
local export_path = app.fs.joinPath(out, "export.toml")
for _, path in ipairs({ app.fs.joinPath(out, "pack.toml"), export_path }) do
  local f = io.open(path, "r")
  if f then
    local section = ""
    for line in f:lines() do
      local s = line:match("^%[(.-)%]")
      if s then section = s end
      local letter, hex = line:match('^(%S)%s*=%s*"#(%x%x%x%x%x%x)"')
      if section == "palette" and letter and not palette[letter] then
        palette[letter] = hex:lower()
        order[#order + 1] = letter
        if not used[hex:lower()] then used[hex:lower()] = letter end
      end
    end
    f:close()
  end
end

local function letter_for(hex)
  if used[hex] then return used[hex] end
  for i = 1, #LETTERS do
    local l = LETTERS:sub(i, i)
    if not palette[l] then
      palette[l] = hex
      order[#order + 1] = l
      used[hex] = l
      return l
    end
  end
  fail("more colours than letters")
end

local pc = app.pixelColor
local function frame_rows(frame_number)
  local img = Image(spr.width, spr.height, ColorMode.RGB)
  img:drawSprite(spr, frame_number)
  local rows = {}
  for y = 0, spr.height - 1 do
    local row = {}
    for x = 0, spr.width - 1 do
      local c = img:getPixel(x, y)
      if pc.rgbaA(c) < 128 then
        row[#row + 1] = "."
      else
        row[#row + 1] = letter_for(("%02x%02x%02x"):format(pc.rgbaR(c), pc.rgbaG(c), pc.rgbaB(c)))
      end
    end
    rows[#rows + 1] = table.concat(row)
  end
  return rows
end

local source = app.fs.fileName(spr.filename)
local moods = {}
local tags = {}
for _, tag in ipairs(spr.tags) do tags[#tags + 1] = tag end
if #tags == 0 then fail("no tags: tag the frames idle, working, waiting, failed") end
for _, tag in ipairs(tags) do
  local held = {}
  local k = 0
  for n = tag.fromFrame.frameNumber, tag.toFrame.frameNumber do
    k = k + 1
    local pose = ("%s-%d"):format(tag.name, k)
    local ticks = math.max(1, math.floor(spr.frames[n].duration / TICK + 0.5))
    held[#held + 1] = ('"%s:%d"'):format(pose, ticks)
    local path = app.fs.joinPath(out, ("%s_%s.txt"):format(size, pose))
    local w = io.open(path, "w") or fail("cannot write " .. path)
    w:write(("# %s, pose %s, frame %d: exported by export-pack.lua; edit the sprite, not this file.\n"):format(source, pose, n))
    for _, row in ipairs(frame_rows(n)) do w:write(row, "\n") end
    w:close()
  end
  if MOODS[tag.name] then moods[tag.name] = "[" .. table.concat(held, ", ") .. "]" end
end

local w = io.open(export_path, "w") or fail("cannot write " .. export_path)
w:write("# Written by export-pack.lua from the sprites' palette and tags; pack.toml overrides any key here.\n\n[palette]\n")
for _, l in ipairs(order) do w:write(('%s = "#%s"\n'):format(l, palette[l])) end
w:write("\n[moods]\n")
for _, m in ipairs(MOOD_ORDER) do
  if moods[m] then w:write(("%s = %s\n"):format(m, moods[m])) end
end
w:close()
print(("export-pack: %s -> %s (%s, %d tags, %d colours)"):format(source, out, size, #tags, #order))
