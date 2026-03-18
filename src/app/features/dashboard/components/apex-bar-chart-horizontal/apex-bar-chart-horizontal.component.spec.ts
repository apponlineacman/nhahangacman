import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApexBarChartHorizontalComponent } from './apex-bar-chart-horizontal.component';

describe('ApexBarChartHorizontalComponent', () => {
  let component: ApexBarChartHorizontalComponent;
  let fixture: ComponentFixture<ApexBarChartHorizontalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApexBarChartHorizontalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApexBarChartHorizontalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
