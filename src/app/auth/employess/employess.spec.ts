import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Employess } from './employess';

describe('Employess', () => {
  let component: Employess;
  let fixture: ComponentFixture<Employess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Employess]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Employess);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
