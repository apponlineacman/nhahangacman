import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserSearchDataComponent } from './user-search-data.component';

describe('UserSearchDataComponent', () => {
  let component: UserSearchDataComponent;
  let fixture: ComponentFixture<UserSearchDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserSearchDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserSearchDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
