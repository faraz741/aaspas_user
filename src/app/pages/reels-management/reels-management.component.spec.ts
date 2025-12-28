import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReelsManagementComponent } from './reels-management.component';

describe('ReelsManagementComponent', () => {
  let component: ReelsManagementComponent;
  let fixture: ComponentFixture<ReelsManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReelsManagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ReelsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
