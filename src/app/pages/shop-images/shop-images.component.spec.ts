import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShopImagesComponent } from './shop-images.component';

describe('ShopImagesComponent', () => {
  let component: ShopImagesComponent;
  let fixture: ComponentFixture<ShopImagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopImagesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShopImagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
