import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KarigarListComponent } from './karigar-list.component';

describe('KarigarListComponent', () => {
  let component: KarigarListComponent;
  let fixture: ComponentFixture<KarigarListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KarigarListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KarigarListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
