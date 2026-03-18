import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserDataFilterMobileComponent } from './user-data-filter-mobile.component';

describe('UserDataFilterMobileComponent', () => {
  let component: UserDataFilterMobileComponent;
  let fixture: ComponentFixture<UserDataFilterMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserDataFilterMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserDataFilterMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
