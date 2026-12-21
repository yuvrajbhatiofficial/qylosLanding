import Lenis from "lenis";
import "lenis/dist/lenis.css";

/* Smooth scrolling */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!calm) new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });

/* Liquid glass: the edge of the glass bends what is behind it. Only Chromium can bend a backdrop; elsewhere the .glass style stays frosted. */
const bends = /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#a)");
const NS = "http://www.w3.org/2000/svg";
function lens(el: HTMLElement, id: string) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0";
    document.body.append(svg);
    const shape = () => {
        const w = el.offsetWidth, h = el.offsetHeight;
        if (!w || !h) return;
        const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
        const edge = Math.min(22, h / 2.4), map = document.createElement("canvas");
        map.width = w;
        map.height = h;
        const ctx = map.getContext("2d")!, data = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            // How far this point is from the edge of the rounded shape, and which way the edge is
            const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
            const qx = Math.abs(px) - (w / 2 - radius), qy = Math.abs(py) - (h / 2 - radius);
            const ox = Math.max(qx, 0), oy = Math.max(qy, 0), far = Math.hypot(ox, oy);
            const deep = -(far + Math.min(Math.max(qx, qy), 0) - radius);
            const bend = deep <= 0 ? 0 : (1 - Math.min(deep / edge, 1)) ** 2;
            const nx = far ? (ox / far) * Math.sign(px) : qx > qy ? Math.sign(px) : 0, ny = far ? (oy / far) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
            const i = (y * w + x) * 4;
            data.data[i] = 128 - nx * bend * 127;
            data.data[i + 1] = 128 - ny * bend * 127;
            data.data[i + 2] = 128;
            data.data[i + 3] = 255;
        }
        ctx.putImageData(data, 0, 0);
        svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${map.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="52" xChannelSelector="R" yChannelSelector="G"/></filter>`;
        el.style.backdropFilter = `blur(${el.dataset.lens || 3}px) url(#${id}) saturate(1.3)`;
    };
    new ResizeObserver(shape).observe(el);
}
if (bends) document.querySelectorAll<HTMLElement>("[data-lens]").forEach((el, i) => lens(el, `lens-${i}`));
