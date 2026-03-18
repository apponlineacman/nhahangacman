import _ from 'lodash';

(function (factory, undefined) {
    if (typeof define === 'function' && define.amd) {
        // AMD
        define(['jquery'], factory);
    } else if (typeof module === 'object' && typeof module.exports === 'object') {
        // CommonJS (Not Used in Angular)
        module.exports = factory($);
    } else {
        // Global jQuery
        factory(jQuery);
    }
}(function ($, undefined) {

    if ($.fn.resizableSafe)
        return;

    $.fn.resizableSafe = function fnResizable(options) {
        var defaultOptions = {
            // selector for handle that starts dragging
            handleSelector: null,
            // resize the width
            resizeWidth: true,
            // resize the height
            resizeHeight: true,
            // the side that the width resizing is relative to
            resizeWidthFrom: 'right',
            // the side that the height resizing is relative to
            resizeHeightFrom: 'bottom',
            // hook into start drag operation (event passed)
            onDragStart: null,
            // hook into stop drag operation (event passed)
            onDragEnd: null,
            // hook into each drag operation (event passed)
            onDrag: null,
            // disable touch-action on $handle
            // prevents browser level actions like forward back gestures
            //giống event.preventDefault thôi để giúp cho thao tác của ta được smooth không
            //bị ảnh hưởng bới cái khác
            touchActionNone: true,
            // instance id
            instanceId: null,
            //min width
            minWidth: 30,
            //min height
            minHeight: 50,
            //max width:
            maxWidth: 500,
            //max height
            maxHeight: 500,
            //check is add icon resize width and height
            isResizeWidth: false,
            isResizeHeight: false,
            handleId: '',
            isAddHandle: false,
            aspectRatio: false,
            destroy: false,
            isDetal: false,
            isChangeWidthofNextTd: false
        };
        if (typeof options == "object") {
            defaultOptions = $.extend(defaultOptions, options);
        }

        return this.each(function () {
            var opt = $.extend({}, defaultOptions);
            if (!opt.instanceId) {

                opt.instanceId = "rsz_" + new Date().getTime();
            }

            var startPos, startTransition, resizeType, startWidth, nextStartWidth, isResizing, $nextColumn, minWidth, minWidthNext;

            // get the element to resize 
            var $el = $(this);
            var $handle;
            var $handleE, $handleS;

            if (opt.destroy == true) {
                $el.css('position', '');
                opt = $el.data('resizableCustom');
                if (!opt)
                    return;

                $handle = getHandle(opt.handleSelector, $el);
                $handle.off("mousedown." + opt.instanceId + " touchstart." + opt.instanceId);
                if (opt.touchActionNone) {
                    $handle.css("touch-action", "");
                }
                $el.removeClass("resizable");
                if (opt.handleSelector == "> .win-size-grip") {
                    $el.find('.win-size-grip').remove();
                }
                $el.find('.resizer').remove();
                return;
            }

            $el.data('resizableCustom', opt);
            if (opt.isResizeWidth) {
                addHandleWidth($el);
            }

            if (opt.isResizeHeight) {
                addHandleHeight($el);
            }

            // get the drag handle
            if (opt.handleSelector && opt.isAddHandle) {
                addDefaultHanldeSelector($el)
                $handle = getHandle(opt.handleSelector, $el);
            }
            else {
                $handle = getHandle(opt.handleSelector, $el);
            }

            $handleE = getHandle("", $el.find('.ui-resizable-e'))

            $handleS = getHandle("", $el.find('.ui-resizable-s'))

            if (opt.touchActionNone)
                $handle.css("touch-action", "none");

            $el.addClass("resizable");

            $handle.on("mousedown." + opt.instanceId + " touchstart." + opt.instanceId, function (e) {
                startDragging("both", e)
            });
            
            $handleE.on("mousedown." + opt.instanceId + " touchstart." + opt.instanceId, function (e) {
                startDragging("width", e)
            });
            $handleS.on("mousedown." + opt.instanceId + " touchstart." + opt.instanceId, function (e) {
                startDragging("height", e)
            });

            function noop(e) {
                e.stopPropagation();
                e.preventDefault();
            };

            function startDragging(resizeTypeParam, e) {
                // Prevent dragging a ghost image in HTML5 / Firefox and maybe others    
                if (e.preventDefault) {
                    e.preventDefault();
                }

                startPos = getMousePos(e);
                startPos.width = parseInt($el.width(), 10);
                startPos.height = parseInt($el.height(), 10);
                startTransition = $el.css("transition");


                isResizing = true;
                $nextColumn = $el.next('td[data-gjs-highlightable]');

                if ($nextColumn.hasClass('no-resize')) {
                    $nextColumn = $nextColumn.next('td:not(.no-resize)');
                }

                nextStartWidth = $nextColumn.width();

                //loại bỏ transition ra khỏi element như là scale animation (nghĩa là co dãn ngay lập tức)
                $el.css("transition", "none");
                if (opt.onDragStart) {
                    if (opt.onDragStart(e, $el, opt) === false) {
                        return;
                    }
                }
                resizeType = resizeTypeParam
                minWidth = $el.css('min-width')
                minWidthNext = $nextColumn.css('min-width');



                $(document).on('mousemove.' + opt.instanceId, doDrag);
                $(document).on('mouseup.' + opt.instanceId, stopDragging);
                if (window.Touch || navigator.maxTouchPoints) {
                    $(document).on('touchmove.' + opt.instanceId, doDrag);
                    $(document).on('touchend.' + opt.instanceId, stopDragging);
                }
                $(document).on('selectstart.' + opt.instanceId, noop); // disable selection
                $("iframe").css("pointer-events", "none");
            }

            function doDrag(e) {
                var pos = getMousePos(e);
                var height = startPos.height;
                var width = startPos.width;
                var deltaX = e.clientX - startPos.x;
                var deltaY = e.clientY - startPos.y;
                // var currentNextWidth = $nextColumn.width();
                // var currentNextWidth = Math.max(10, $nextColumn.width() - deltaX); // Ensuring minimum width
                const speedFactor = 0.1; // Thử với giá trị nhỏ hơn để làm giảm tốc độ thay đổi
                //caculate max width and height of the parent element of $el
                var parentOfEl = $el.parent();

                if (parentOfEl.length > 0) {
                    defaultOptions.maxWidth = parentOfEl.width();
                    defaultOptions.maxHeight = parentOfEl.height();
                    defaultOptions.minWidth = 100
                }


                if ((opt.resizeWidthFrom === 'left' || opt.resizeWidthFrom === 'right') && (resizeType == 'width' || resizeType == 'both')) {
                    if (opt.resizeWidthFrom === 'left') {
                        width = width - pos.x + startPos.x;
                    } else {
                        width = width + pos.x - startPos.x;
                    }
                    // if (opt.isDetal) {
                    //     width = width + deltaX * speedFactor;
                    // }

                    width = Math.min(Math.max(width, defaultOptions.minWidth), defaultOptions.maxWidth);
                }


                if ((opt.resizeHeightFrom === 'top' || opt.resizeHeightFrom === 'bottom') && (resizeType == 'height' || resizeType == 'both')) {
                    if (opt.resizeHeightFrom == 'top') {
                        height = height - pos.y + startPos.y;
                    } else {
                        height = height + pos.y - startPos.y;
                    }
                    // if (opt.isDetal) {
                    //     height = height + deltaY;
                    // }
                    height = Math.min(Math.max(height, defaultOptions.minHeight), defaultOptions.maxHeight);
                }

                if (width <= parseInt(minWidth, 10)) {
                    return;
                }


                if (!opt.onDrag || opt.onDrag(e, $el, width, height, opt) !== false) {
                    // Kiểm tra nếu có yêu cầu thay đổi chiều cao và chiều rộng

                    if (opt.isChangeWidthofNextTd) {
                        if (!isResizing) return;

                        // Tính toán chiều rộng mới
                        const diffX = pos.x - startPos.x;
                        let newWidth = startPos.width + diffX;
                        let newNextWidth = nextStartWidth - diffX;
                        let isDirection = detectDirection(startPos.x, startPos.y, pos.x, pos.y);
                        if ( isDirection == "1" || isDirection == "3" || isDirection=="4") {

                            if (newNextWidth <= parseInt(minWidthNext, 10)) {
                                return;
                            }
                        }
                        // Apply the new widths if they are valid
                        if (newWidth > 30 && newNextWidth > 30) {
                            $el.width(newWidth);
                            $nextColumn.width(newNextWidth);
                        }
                    } else {
                        if (opt.resizeHeight)
                            $el.height(height);

                        if (opt.resizeWidth)
                            $el.width(width);

                        if (opt.aspectRatio) {
                            var aspectRatioValue = 10 / 9; // Tỉ lệ chiều rộng / chiều cao

                            const updateDimensions = _.throttle(function () {
                                if (opt.isDetal) {
                                    let currentWidth = $el.width();
                                    let currentHeight = $el.height();

                                    // Điều chỉnh chiều rộng và chiều cao sau mỗi thay đổi
                                    if (deltaX !== 0) {
                                        currentWidth += deltaX * speedFactor;
                                        currentHeight = currentWidth / aspectRatioValue;  // Giữ tỷ lệ chiều rộng / chiều cao
                                    }

                                    if (deltaY !== 0) {
                                        currentHeight += deltaY * speedFactor;
                                        currentWidth = currentHeight * aspectRatioValue;  // Giữ tỷ lệ chiều rộng / chiều cao
                                    }

                                    // Đảm bảo chiều rộng không vượt quá giới hạn tối đa
                                    if (currentWidth > defaultOptions.maxWidth) {
                                        currentWidth = defaultOptions.maxWidth;
                                        currentHeight = currentWidth / aspectRatioValue;  // Điều chỉnh chiều cao sao cho tỷ lệ đúng
                                    }

                                    // Đảm bảo chiều cao không vượt quá giới hạn tối đa
                                    if (currentHeight > defaultOptions.maxHeight) {
                                        currentHeight = defaultOptions.maxHeight;
                                        currentWidth = currentHeight * aspectRatioValue;  // Điều chỉnh chiều rộng sao cho tỷ lệ đúng
                                    }

                                    // Cập nhật chiều rộng và chiều cao
                                    $el.width(currentWidth);
                                    $el.height(currentHeight);
                                }
                            }, 10);  // Thời gian trễ là 50ms để giảm tần suất cập nhật

                            // Gọi updateDimensions để thực thi việc cập nhật sau mỗi thay đổi
                            updateDimensions();
                        }
                    }
                }

            }

            function stopDragging(e) {
                e.stopPropagation();
                e.preventDefault();

                //bắt dấu và cập nhật vị trí phần tử
                $(document).off('mousemove.' + opt.instanceId);
                //kết thúc di chuyển phần tử
                $(document).off('mouseup.' + opt.instanceId);

                if (window.Touch || navigator.maxTouchPoints) {
                    $(document).off('touchmove.' + opt.instanceId);
                    $(document).off('touchend.' + opt.instanceId);
                }
                $(document).off('selectstart.' + opt.instanceId, noop);

                // reset changed values
                $el.css("transition", startTransition);
                $("iframe").css("pointer-events", "auto");

                if (opt.onDragEnd)
                    opt.onDragEnd(e, $el, opt);

                return false;

            }

            function getMousePos(e) {
                //client là viewport (responsive hơn) pagex là window của sổ 
                var pos = { x: 0, y: 0, width: 0, height: 0 };
                if (typeof e.clientX === "number") {

                    pos.x = e.clientX;
                    pos.y = e.clientY;
                } else if (e.originalEvent.touches) {
                    pos.x = e.originalEvent.touches[0].clientX;
                    pos.y = e.originalEvent.touches[0].clientY;
                } else
                    return null;


                return pos;
            }

            function getHandle(selector, $el) {
                if (selector && selector.trim()[0] === ">") {
                    selector = selector.trim().replace(/^>\s*/, "");
                    return $el.find(selector);
                }
                return selector ? $el.parent().find(selector) : $el;
            }

            function addHandle($el, $icon) {
                const block = $icon;

                if (!$el.find('.win-size-grip').length >= 1) {
                    $el.append(block);
                }
            }

            function addHandleWidth($el) {
                const block = `
                <div class="ui-resizable-handle ui-resizable-e"></div>
                `
                addHandle($el, block)
            }

            function addHandleHeight($el) {
                const block = `
                    <div class="ui-resizable-handle ui-resizable-s"></div>
                `
                addHandle($el, block)
            }

            function addDefaultHanldeSelector($el) {
                var opt = $.extend({}, defaultOptions);

                const block = `
                    <div class="win-size-grip" id="${opt.handleId}" style="touch-action: none;"></div>
                `
                addHandle($el, block)

            }

            function detectDirection(x1, y1, x2, y2) {
                let deltaX = x2 - x1;
                let deltaY = y2 - y1;

                if (Math.abs(deltaX) > Math.abs(deltaY)) {
                    if (deltaX > 0) {
                        return "1"
                    } else {
                        return "2"
                    }
                } else {
                    if (deltaY > 0) {

                        return "3"
                    } else {
                        return "4"
                    }
                }
            }
        });

    };

    if (!$.fn.resizableCustom)
        $.fn.resizableCustom = $.fn.resizableSafe;
}));
