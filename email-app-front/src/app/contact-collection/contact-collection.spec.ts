import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactCollection } from './contact-collection';

describe('ContactCollection', () => {
  let component: ContactCollection;
  let fixture: ComponentFixture<ContactCollection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactCollection]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactCollection);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
