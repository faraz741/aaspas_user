import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShopListingsComponent } from './shop-listings.component';

describe('ShopListingsComponent', () => {
  let component: ShopListingsComponent;
  let fixture: ComponentFixture<ShopListingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopListingsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShopListingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
