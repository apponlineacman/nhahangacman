import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleDataMobileComponent } from './role-data-mobile.component';

describe('RoleDataMobileComponent', () => {
  let component: RoleDataMobileComponent;
  let fixture: ComponentFixture<RoleDataMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleDataMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoleDataMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
