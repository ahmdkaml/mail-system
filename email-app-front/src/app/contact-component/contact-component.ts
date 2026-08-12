import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Contact, ServiceInterface } from '../service-interface';
import { MockService } from '../mock-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RealService } from '../real-service';

@Component({
  selector: 'app-contact-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-component.html',
  styleUrl: './contact-component.css',
})
export class ContactComponent {
  @Input() contact!: Contact | null;
  @Output() contactCleared = new EventEmitter<void>();
  @Output() contactUpdated = new EventEmitter<Contact>();
  @Output() contactDeleted = new EventEmitter<number>();

  private service: ServiceInterface = inject(RealService);

  isEditing = false;
  editName = '';
  editEmails: string[] = [];

  undisplayContact() {
    this.contact = null;
    this.contactCleared.emit();
  }

  onEdit() {
    this.isEditing = true;
    if (this.contact) {
      this.editName = this.contact.name;
      this.editEmails = [...this.contact.emails];
    }
  }

  noChanges(): boolean {
    if (!this.contact) {
      return true;
    }
    const nameUnchanged = this.editName === this.contact.name;
    const emailsUnchanged = this.editEmails.length === this.contact.emails.length &&
      this.editEmails.every((email, index) => email === this.contact!.emails[index]);
    return nameUnchanged && emailsUnchanged;
  }

  trackByIndex(index: number, item: any) {
    return index;
  }

  confirmEdit() {
    if (this.contact) {
      this.contact.name = this.editName;
      this.contact.emails = this.editEmails.filter(email => email.trim() !== '');

      this.service.updateContact(Number(sessionStorage.getItem("userId")), this.contact)
      .then((data) => {this.contactUpdated.emit(data);})
      .catch(() => {alert("ERROR IN UPDATING A CONTACT")});
      

      this.editName = '';
      this.editEmails = [];
      this.isEditing = false;
    }
  }

  cancelEdit() {
    this.editName = '';
    this.editEmails = [];
    this.isEditing = false;
  }

  deleteContact() {
    if (this.contact) {
      this.service.deleteContact(Number(sessionStorage.getItem("userId")), this.contact.id)
      .then(() => {console.log("deletion of contact is successful")})
      .catch(() => {alert("ERROR IN DELETING A CONTACT")});
      this.contactDeleted.emit(this.contact.id);
      this.contact = null;
      this.contactCleared.emit();
    }
  }

  addEmailField() {
    this.editEmails.push('');
  }

  removeEmailField(index: number) {
    this.editEmails.splice(index, 1);
  }
}
