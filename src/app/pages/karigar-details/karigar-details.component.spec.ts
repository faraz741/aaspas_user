import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KarigarDetailsComponent } from './karigar-details.component';

describe('KarigarDetailsComponent', () => {
  let component: KarigarDetailsComponent;
  let fixture: ComponentFixture<KarigarDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KarigarDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KarigarDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
