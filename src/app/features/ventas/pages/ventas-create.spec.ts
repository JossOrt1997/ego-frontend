import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VentasCreate } from './ventas-create/ventas-create';

describe('VentasCreate', () => {
  let component: VentasCreate;
  let fixture: ComponentFixture<VentasCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VentasCreate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VentasCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
