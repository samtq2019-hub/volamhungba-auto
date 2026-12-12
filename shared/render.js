
        (function(hideMap) {
            try {
                window.__vlmHideMap = !!hideMap;
                window.__vlmThermalEco = true;

                try {
                    const root = document.documentElement;
                    if (root && root.classList) {
                        root.classList.toggle('__vlm-hide-map', !!hideMap);
                    }
                } catch(eCls) {}

                const styleId = '__vlm_render_opt_css';
                if (!document.getElementById(styleId) && (document.head || document.documentElement)) {
                    const st = document.createElement('style');
                    st.id = styleId;
                    st.textContent = `
                        html.__vlm-hide-map #mapCanvas,
                        html.__vlm-hide-map #bgCanvas,
                        html.__vlm-hide-map #terrainCanvas,
                        html.__vlm-hide-map #worldMap,
                        html.__vlm-hide-map #minimap,
                        html.__vlm-hide-map .minimap,
                        html.__vlm-hide-map .map-bg,
                        html.__vlm-hide-map .map-layer,
                        html.__vlm-hide-map .tile-layer,
                        html.__vlm-hide-map [data-layer="map"],
                        html.__vlm-hide-map img[src*="/map" i],
                        html.__vlm-hide-map img[src*="bando" i],
                        html.__vlm-hide-map img[src*="terrain" i],
                        html.__vlm-hide-map img[src*="tile" i] {
                            display: none !important;
                            visibility: hidden !important;
                            opacity: 0 !important;
                        }
                        html.__vlm-hide-map body,
                        html.__vlm-hide-map #game,
                        html.__vlm-hide-map #stage,
                        html.__vlm-hide-map #arena,
                        html.__vlm-hide-map .game-stage,
                        html.__vlm-hide-map canvas {
                            background-color: #000 !important;
                            background-image: none !important;
                        }
                    `;
                    (document.head || document.documentElement).appendChild(st);
                }

                if (window.__vlmCanvasOptInstalled) return;
                window.__vlmCanvasOptInstalled = true;

                const classCache = (typeof WeakMap === 'function') ? new WeakMap() : null;
                const mapPatterns = (typeof WeakSet === 'function') ? new WeakSet() : null;
                const mapRe = /\/map|bando|terrain|ground|tile|backdrop|scenebg|\/bg\/|_bg|background|worldmap|minimap/i;

                function isMapSource(img) {
                    if (!img) return false;
                    if (classCache && classCache.has(img)) return classCache.get(img);
                    let isMap = false;
                    try {
                        const ds = img.dataset || {};
                        const rawSrc = typeof img.currentSrc === 'string' && img.currentSrc
                            ? img.currentSrc
                            : (typeof img.src === 'string' ? img.src : '');
                        const shortSrc = rawSrc.indexOf('data:') === 0 ? '' : rawSrc.slice(0, 180);
                        const meta = (
                            shortSrc + ' ' +
                            (img.id || '') + ' ' +
                            (typeof img.className === 'string' ? img.className : '') + ' ' +
                            (img.alt || '') + ' ' +
                            (ds.type || '') + ' ' + (ds.kind || '') + ' ' + (ds.layer || '') + ' ' + (ds.role || '')
                        );
                        if (meta.trim()) {
                            isMap = mapRe.test(meta);
                        }
                    } catch(e) {}
                    if (classCache && typeof img === 'object') {
                        try { classCache.set(img, isMap); } catch(e2) {}
                    }
                    return isMap;
                }

                function shouldSkipAllRender() {
                    return !!(window.__isSleepMode || window.__isAppInBackground);
                }

                function ensureClearedForFrame(ctx, origClear) {
                    const cv = ctx.canvas;
                    if (!cv) return;
                    const seq = window.__vlmFrameSeq || 0;
                    if (seq && cv.__vlmClearedSeq !== seq) {
                        cv.__vlmClearedSeq = seq;
                        try { origClear.call(ctx, 0, 0, cv.width, cv.height); } catch(e) {}
                    }
                }

                if (typeof CanvasRenderingContext2D !== 'undefined' && CanvasRenderingContext2D.prototype) {
                    const proto = CanvasRenderingContext2D.prototype;
                    const origClearRect = proto.clearRect;
                    const origDrawImage = proto.drawImage;
                    const origFillRect = proto.fillRect;
                    const origStrokeRect = proto.strokeRect;
                    const origFillText = proto.fillText;
                    const origStrokeText = proto.strokeText;
                    const origFill = proto.fill;
                    const origStroke = proto.stroke;
                    const origCreatePattern = proto.createPattern;

                    proto.clearRect = function(x, y, w, h) {
                        if (shouldSkipAllRender()) return;
                        try {
                            const cv = this.canvas;
                            if (cv && w >= cv.width * 0.5 && h >= cv.height * 0.5) {
                                cv.__vlmClearedSeq = window.__vlmFrameSeq || 0;
                            }
                        } catch(e) {}
                        return origClearRect.apply(this, arguments);
                    };

                    if (origCreatePattern) {
                        proto.createPattern = function(image, repetition) {
                            const pat = origCreatePattern.apply(this, arguments);
                            try {
                                if (pat && mapPatterns && isMapSource(image)) {
                                    mapPatterns.add(pat);
                                }
                            } catch(e) {}
                            return pat;
                        };
                    }

                    proto.drawImage = function(img) {
                        if (shouldSkipAllRender()) return;
                        if (this.shadowBlur > 0) this.shadowBlur = 0;
                        if (window.__vlmHideMap) {
                            ensureClearedForFrame(this, origClearRect);
                            if (isMapSource(img)) return;
                            try {
                                const cv = this.canvas;
                                let dw = 0, dh = 0;
                                if (arguments.length >= 9) {
                                    dw = Math.abs(arguments[7] || 0);
                                    dh = Math.abs(arguments[8] || 0);
                                } else if (arguments.length >= 5) {
                                    dw = Math.abs(arguments[3] || 0);
                                    dh = Math.abs(arguments[4] || 0);
                                } else if (img) {
                                    dw = img.naturalWidth || img.width || 0;
                                    dh = img.naturalHeight || img.height || 0;
                                }
                                if (cv && cv.width > 0 && cv.height > 0 &&
                                    dw >= cv.width * 0.45 && dh >= cv.height * 0.45) {
                                    return;
                                }
                            } catch(eDim) {}
                        }
                        return origDrawImage.apply(this, arguments);
                    };

                    proto.fillRect = function(x, y, w, h) {
                        if (shouldSkipAllRender()) return;
                        if (window.__vlmHideMap) {
                            if (mapPatterns && this.fillStyle && mapPatterns.has(this.fillStyle)) return;
                            try {
                                const cv = this.canvas;
                                if (cv && w >= cv.width * 0.85 && h >= cv.height * 0.85) {
                                    const fs = String(this.fillStyle || '').toLowerCase();
                                    if (fs !== '#000000' && fs !== '#000' && fs !== 'black' && fs !== 'rgb(0, 0, 0)') {
                                        ensureClearedForFrame(this, origClearRect);
                                        return;
                                    }
                                }
                            } catch(eFr) {}
                        }
                        return origFillRect.apply(this, arguments);
                    };

                    proto.strokeRect = function() {
                        if (shouldSkipAllRender()) return;
                        return origStrokeRect.apply(this, arguments);
                    };

                    proto.fillText = function(text) {
                        if (shouldSkipAllRender()) return;
                        if (this.shadowBlur > 0) this.shadowBlur = 0;
                        return origFillText.apply(this, arguments);
                    };

                    proto.strokeText = function(text) {
                        if (shouldSkipAllRender()) return;
                        if (this.shadowBlur > 0) this.shadowBlur = 0;
                        return origStrokeText.apply(this, arguments);
                    };

                    proto.fill = function() {
                        if (shouldSkipAllRender()) return;
                        if (window.__vlmHideMap && mapPatterns && this.fillStyle && mapPatterns.has(this.fillStyle)) return;
                        return origFill.apply(this, arguments);
                    };

                    proto.stroke = function() {
                        if (shouldSkipAllRender()) return;
                        return origStroke.apply(this, arguments);
                    };
                }

                if (typeof WebGLRenderingContext !== 'undefined' && WebGLRenderingContext.prototype) {
                    const glp = WebGLRenderingContext.prototype;
                    const origDrawArrays = glp.drawArrays;
                    const origDrawElements = glp.drawElements;
                    if (origDrawArrays) {
                        glp.drawArrays = function() {
                            if (shouldSkipAllRender()) return;
                            return origDrawArrays.apply(this, arguments);
                        };
                    }
                    if (origDrawElements) {
                        glp.drawElements = function() {
                            if (shouldSkipAllRender()) return;
                            return origDrawElements.apply(this, arguments);
                        };
                    }
                }
            } catch(e) {}
        })(__HIDEMAP__);
        