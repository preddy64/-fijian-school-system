import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Admissions } from './admissions';

describe('Admissions', () => {
  let component: Admissions;
  let fixture: ComponentFixture<Admissions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Admissions],
      providers: [provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Admissions);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
