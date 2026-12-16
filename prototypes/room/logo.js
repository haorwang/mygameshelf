// 乐其乐游戏坊 · Le Sapiens Game Lab 的笑脸手柄标志（12-16 定稿，取自 brand/final/Le-Sapiens-02-Bold/Variants/A-EN.svg 的手柄部分）。
// 覆盖 brand.js 的 brandLogo()/BRAND.get()：房间里电视待机画面、海报、卡带标签都换成新标志和新名字。
(function () {
  const P = [["#1C1329", "M112 12H272V21H293V30H307V40H317V52H326V67H336V123H326V140H318V160H329V193H318V208H308V222H237V208H227V193H218V176H167V193H158V208H149V222H79V208H68V193H58V160H68V140H60V123H49V67H59V52H68V40H79V30H94V21H112Z"], ["#E6B87B", "M75 160H94V167H112V176H150V193H138V208H88V193H75Z"], ["#FFEABD", "M75 160H94V167H112V176H129V193H75Z"], ["#FAD59D", "M96 193H112V208H96Z"], ["#E6B87B", "M294 160H311V193H297V208H246V193H235V176H273V167H294Z"], ["#FFEABD", "M294 160H311V193H259V176H294Z"], ["#E6B87B", "M112 27H272V38H290V44H298V53H308V67H319V123H307V140H295V152H273V160H112V152H89V140H78V123H66V67H77V52H87V44H95V38H112Z"], ["#FFEABD", "M112 27H272V38H290V44H298V53H308V67H319V108H307V122H295V135H273V144H112V135H89V123H79V108H66V67H77V52H87V44H95V38H112Z"], ["#FFF5D9", "M112 27H272V40H112V51H95V67H78V92H66V67H77V52H87V44H95V38H112Z"], ["#FFF5D9", "M272 38H290V44H298V53H308V67H297V53H290V51H272Z"], ["#1C1329", "M112 66H136V83H153V108H136V125H112V108H95V83H112Z"], ["#1C1329", "M170 108H182V123H214V108H226V124H214V137H182V124H170Z"], ["#FF3915", "M244 56H262V66H272V83H262V93H244V83H235V66H244Z"], ["#3354FF", "M278 92H296V101H306V119H296V129H278V119H269V101H278Z"], ["#F8D7A2", "M273 167H294V176H273Z"]];
  const PATHS = P.map(([f, d]) => [f, new Path2D(d)]);
  // 手柄原图坐标范围 x 49–336, y 12–222（287×210）
  function draw(g, x, y, w, h) {
    const s = Math.min(w / 287, h / 210); g.save(); g.translate(x + (w - 287 * s) / 2, y + (h - 210 * s) / 2); g.scale(s, s); g.translate(-49, -12);
    for (const [f, p] of PATHS) { g.fillStyle = f; g.fill(p); }
    g.restore();
  }
  window.drawStudioMark = draw;
  window.brandLogo = function (px, opt = {}) {
    const res = opt.res || px, c = document.createElement('canvas'); c.width = c.height = res; draw(c.getContext('2d'), 0, 0, res, res);
    if (res === px) return c;
    const o = document.createElement('canvas'); o.width = o.height = px; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, px, px); return o;
  };
  const b = { id: 'lesapiens', name: '乐其乐', en: 'LE SAPIENS', full: 'Le Sapiens', enFull: 'LE SAPIENS', fullZh: '乐其乐游戏坊', tag: 'Le Sapiens Game Lab' };
  window.BRAND = Object.assign(window.BRAND || {}, { get: () => b });
})();
