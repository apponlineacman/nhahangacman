import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserDataMobileComponent } from './user-data-mobile.component';

describe('UserDataMobileComponent', () => {
  let component: UserDataMobileComponent;
  let fixture: ComponentFixture<UserDataMobileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserDataMobileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserDataMobileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
