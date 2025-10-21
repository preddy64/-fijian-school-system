import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClassAssessment } from './class-assessment';

describe('ClassAssessment', () => {
  let component: ClassAssessment;
  let fixture: ComponentFixture<ClassAssessment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassAssessment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClassAssessment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
