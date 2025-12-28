import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OtherChargesComponent } from './other-charges.component';

describe('OtherChargesComponent', () => {
  let component: OtherChargesComponent;
  let fixture: ComponentFixture<OtherChargesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OtherChargesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OtherChargesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
