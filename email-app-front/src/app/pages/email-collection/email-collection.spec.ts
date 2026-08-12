import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailCollectionComponent } from './email-collection';

describe('EmailCollection', () => {
  let component: EmailCollectionComponent;
  let fixture: ComponentFixture<EmailCollectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailCollectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmailCollectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
