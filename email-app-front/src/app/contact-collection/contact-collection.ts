import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceInterface , Contact, User} from '../service-interface';
import { FormsModule} from '@angular/forms';
import { MockService } from '../mock-service';
import { ContactComponent } from '../contact-component/contact-component';
import { RealService } from '../real-service';

type SortStrategy = 'default' | 'nameAsc' | 'nameDesc';

@Component({
  selector: 'app-contact-collection',
  standalone: true,
  imports: [FormsModule, CommonModule, ContactComponent],
  templateUrl: './contact-collection.html',
  styleUrls: ['./contact-collection.css'],
})
export class ContactCollection implements OnInit {
  @Input() selectedContact: Contact | null = null;
  @Output() contactSelected = new EventEmitter<Contact>();

  contacts: Contact[] = [];
  allContacts: Contact[] = [];
  currentSortStrategy: SortStrategy = 'default';
  showContactInput: boolean = false;
  newContactName: string = '';
  newContactEmails: string[] = [];

  private service: ServiceInterface = inject(RealService);

  ngOnInit() {
    this.fetchContacts();
  }

  private fetchContacts() {
    this.service.getContact(Number(sessionStorage.getItem("userId")))
    .then((data) => {
      this.allContacts = data; // Cache the full list
      this.contacts = [...this.allContacts]; // Display the full list initially
      this.onSortChanged(this.currentSortStrategy);
      console.log("success " + data);
    })
    .catch(() => {alert("ERROR: showing contacts")});
  }

  selectContact(contact: Contact) {
    this.selectedContact = contact;
    this.contactSelected.emit(contact);
  }

  onSortChanged(strategy: string) {
    this.currentSortStrategy = strategy as SortStrategy;
    if (strategy === 'nameAsc') {
      this.contacts.sort((a, b) => a.name.localeCompare(b.name));
    }
    else if (strategy === 'nameDesc') {
      this.contacts.sort((a, b) => b.name.localeCompare(a.name));
    }
    else {
      this.contacts.sort((a, b) => b.id - a.id);
    }
  }

  searchForContacts(query: string) {
    const searchTerm = query.trim().toLowerCase();

    if (this.showContactInput || this.selectedContact) return;

    if (searchTerm === '') {
      this.contacts = [...this.allContacts];
    } else {
      this.contacts = this.allContacts.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm)
      );
    }
    this.onSortChanged(this.currentSortStrategy);
  }

  onAddContact() {
    this.showContactInput = true;
  }

  confirmAddContact() {
    if (this.newContactName) {
      this.service.addContact(Number(sessionStorage.getItem("userId")), this.newContactName, this.newContactEmails)
      .then((data) => {
        this.allContacts.push(data)
        this.contacts = [...this.allContacts];
        this.onSortChanged(this.currentSortStrategy);
      })
      .catch(() => {alert("ERROR IN ADDIN A CONTACT");});
      this.newContactName = '';
      this.newContactEmails = [];
      this.showContactInput = false;
    }
  }

  addEmailField() {
    this.newContactEmails.push('');
  }

  trackByIndex(index: number, item: any) {
    return index;
  }

  removeEmailField(index: number) {
    this.newContactEmails.splice(index, 1);
  }

  cancelAddContact() {
    this.newContactName = '';
    this.newContactEmails = [];
    this.showContactInput = false;
  }

  handleContactCleared() {
    this.selectedContact = null;
  }

  handleContactUpdated(updatedContact: Contact) {
    const index = this.allContacts.findIndex(c => c.id === updatedContact.id);
    if (index !== -1) {
      this.allContacts[index] = updatedContact;
      this.contacts = [...this.allContacts];
    }
    this.onSortChanged(this.currentSortStrategy);
  }

  handleContactDeleted(deletedContactId: number) {
    this.selectedContact = null;
    this.allContacts = this.allContacts.filter(contact => contact.id !== deletedContactId);
    this.contacts = [...this.allContacts];
    this.onSortChanged(this.currentSortStrategy);
  }
}

