import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KsSwiperContainerComponent } from './ks-swiper-container.component';

describe('KsSwiperContainerComponent', () => {
  let component: KsSwiperContainerComponent;
  let fixture: ComponentFixture<KsSwiperContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KsSwiperContainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KsSwiperContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
