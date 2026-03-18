import { Directive, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Directive({
  selector: '[appInfinityScroll]'
})
export class InfinityScrollDirective {
  @Input() scrollThreshold = 200;
  @Input() isLoading: boolean = false;
  @Output() scrolled = new EventEmitter<void>();

  constructor(private el: ElementRef) { }

  @HostListener('scroll', ['$event'])
  onScroll(event: Event) {
    if (this.isLoading) return;
    const target = event.target as HTMLElement;

    const scrollTop = target.scrollTop;
    const clientHeight = target.clientHeight;
    const scrollHeight = target.scrollHeight;

    const isAtBottom = Math.ceil(scrollTop + clientHeight) + 300 >= scrollHeight;

    if (isAtBottom) {
      this.loadMore(event);
    }
  }

  private loadMore(event: any) {
    this.scrolled.emit(event);
  }

}
