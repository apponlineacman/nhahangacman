
import _ from 'lodash';

(function (factory, undefined) {
    if (typeof define === 'function' && define.amd) {
        // AMD
        define(['jquery', 'lodash'], factory);
    } else if (typeof module === 'object' && typeof module.exports === 'object') {
        // CommonJS - Not used in Angular
        module.exports = factory($, _);
    } else {
        // Global jQuery and Lodash
        factory(jQuery, _);
    }
}(function ($, _, undefined) {
  
    if ($.fn.draggableSafe)
        return;

    $.fn.draggableSafe = function fnDraggable(options) {
        var defaultOptions = {
            cursor: "move",
            onDragStart : function() { },
        	onDragging : function() { },
        	onDragEnd : function() { },
            destroy: false
        }

        if (typeof options == "object") {
            defaultOptions = $.extend(defaultOptions, options);
        }

        return this.each(function () {
            var opt = $.extend({}, defaultOptions);

            if (!opt.instanceId) {
                opt.instanceId = "rsz_" + new Date().getTime();
            }

            var drag_width, startTransition, drag_height, pos_x, pos_y;

            // get the element to resize 
            var $el = $(this);

            if (options.destroy==true) {
                opt = $el.data('draggableCustom');
                if (!opt)
                    return;

                $el.off("mousedown." + opt.instanceId + " touchstart." + opt.instanceId);
               
                $el.removeClass("draggable");
                $el.removeData('draggableCustom');

                $el.css({
                    cursor: ''
                });

                
                return;
            }

            $el.data('draggableCustom', opt);

            $el.addClass('draggable');
            $el.css({
                cursor: defaultOptions.cursor
            });

            $el.on("mousedown." + opt.instanceId + " touchstart." + opt.instanceId, function (e) {
                startDragging(e)
            });

            function noop(e) {
                e.stopPropagation();
                e.preventDefault();
            };

            function startDragging(e) {
                // Prevent dragging a ghost image in HTML5 / Firefox and maybe others    
                if (e.preventDefault) {
                    e.preventDefault();
                }

            	drag_width = $el.outerWidth(),
                drag_height = $el.outerHeight(),
                pos_y = $el.offset().top  - e.pageY,
                pos_x = $el.offset().left  - e.pageX;
                
                //loại bỏ transition ra khỏi element như là scale animation (nghĩa là co dãn ngay lập tức)
                $el.css("transition", "none");

                if (opt.onDragStart) {
                    if (opt.onDragStart(e, $el, opt) === false) {
                        return;
                    }
                }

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
                // Calculate the new position of the element based on mouse position
                var top = e.pageY + pos_y;
                var left = e.pageX + pos_x;
            
                // Get the parent container and its dimensions
                var parent = $el.parent();
                var parentOffset = parent.offset();
                var parentHeight = parent.outerHeight();
                var parentWidth = parent.outerWidth();
            
                // Calculate the maximum allowed position for the dragged element
                const maxTop = parentOffset.top + parentHeight - drag_height;
                const maxLeft = parentOffset.left + parentWidth - drag_width;
            
                // Constrain the element within the boundaries of the parent container
                top = Math.max(parentOffset.top, Math.min(top, maxTop));
                left = Math.max(parentOffset.left, Math.min(left, maxLeft));
            
                // Apply the constrained position to the element
                throttledUpdate(top, left);
            }
            
            var throttledUpdate = _.throttle(function(top, left) {
                $el.offset({
                    top: top,
                    left: left
                });
            }, 16); // 16ms ~ 60fps
            
            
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
        });
    };

    if (!$.fn.draggadraggableCustomble)
        $.fn.draggableCustom = $.fn.draggableSafe;
}));
