import { Injectable } from '@angular/core';
import { Contact, Email, label, ServiceInterface, User } from './service-interface';

@Injectable({
  providedIn: 'root',
})
export class MockService implements ServiceInterface {
   getLabels(userId: number): Promise<label[]> {
    throw new Error('Method not implemented.');
  }

  mockEmails: Email[] = [{
    to: ["john.doe@example.com"],
    from: "alice.smith@company.com",
    subject: "Meeting Agenda for Q4 Planning",
    emailBody: "Hi John,\n\nPlease find attached the agenda for our Q4 planning meeting scheduled for next Monday at 10 AM.\n\nBest regards,\nAlice",
    attachments: [new File([new Blob(["I am just an email"])], "mock file1")],
    priority: 1,
    id: 1,
    isDeleted: false,
    type: "SENT",
    date: new Date("2024-03-15T10:30:00Z"),
    labels: [],
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 2,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: [],
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 2,
    isDeleted: true,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 3,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 4,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 5,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 5,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 25,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  {
    to: ["sarah.jones@example.com"],
    from: "mark.wilson@company.com",
    subject: "Project Update",
    emailBody: "Hi Sarah,\n\nHere's the weekly update on the Phoenix project. We're on track for the March deadline.\n\nCheers,\nMark",
    attachments: [new File([new Blob(["I am a mock email to see if the app is working or not"])], "mock file2")],
    priority: 2,
    id: 6,
    isDeleted: false,
    type: "SENT",
    date: new Date("2025-02-13T10:30:00Z"),
    labels: []
  },
  ];

  mockLabels = [{ id: 1, name: "important" }, { id: 3, name: "work" }];





  sendEmail(to: string[], fromId: number, subject: string, emailBody: string, priority: number, attachments: File[]): Promise<void> {
    const newEmail: Email = {
      to,
      from:"s",
      subject,
      emailBody: emailBody,
      priority: priority as 1 | 2 | 3 | 4,
      attachments,
      id: this.mockEmails.length + 1,
      isDeleted: false,
      type: "SENT",
      date: new Date(),
      labels: []
    };
    this.mockEmails.push(newEmail);
    console.log("email is sent successfully")
    return Promise.resolve();
  }
  filter(userId: number, to: string[], from: string, subject: string, emailBody: string, priority: number, attachmentsName: string[], date: Date, folderId: string): Email[] { return this.mockEmails; }
  createLabel(userId: number, labelName: string): void {
    this.mockLabels.push({ id: this.mockLabels.length + 2, name:labelName });
    console.log("label is created successfully")
  }
  permanentlyDeleteEmail(userId: number, emailId: number): Promise<void> {
    console.log("email is permanently deleted successfully");
    return Promise.resolve();
  }
  addContact(userId: number, contactName: string, contactEmailsAddresses: string[]): Promise<Contact> { console.log("a contact is added successfully"); return Promise.resolve({id:1, name:"", emails:[""]}); }
  deleteContact(userId: number, contactId: number): Promise<void> { console.log("contact is deleted successfully"); return Promise.resolve()}
  getContact(userId: number): Promise<Contact[]> { return Promise.resolve([{ name: "hamada", emails: ["hamada@gmail.com", "batata@gmail.com"], id: 1 }]); }
  sortEmails(userId: number, folderId: number, sortingStrategy: 'default' | 'priority'): Email[] { return this.mockEmails; }
  updateContact(userId: number, contact: Contact): Promise<Contact> { console.log("contact is updated"); return Promise.resolve({id:1, name:"", emails:[""]}) };
  deleteEmail(userId: number, emailId: number, folderId: number): Promise<void> { console.log("email is deleted successfully");return Promise.resolve(); }
  addToLabel(userId: number, emailId: number, labelId: number): Promise<void> { console.log("email is added to a label successfully"); return Promise.resolve(); }
  removeFromLabel(userId: number, emailId: number, labelId: number): void { console.log("email is removed from label successfully") }
  restoreFromTrash(userId: number, emailId: number): Promise<void> { console.log("email is restored from trash successfully");  return Promise.resolve(); }
  registerUser(userFirstName: string, userLastName: string, userAge: number, userEmail: string, userPassword: string): Promise<void> { console.log("user is registered successfully"); return Promise.resolve();}
  logInUser(userEmail: string, userPassword: string): Promise<User> { return Promise.resolve({ firstName: "hamada", lastName: "abo hamada", age: 101, userId: 2, emailAddress: "123@gmail.com",labels: [{ id: 1, name: "very important" }], password: "1234" }); }
  deleteLabel(userId: number, labelId: number): Promise<void> { this.mockLabels = this.mockLabels.filter(l => l.id !== labelId); console.log("label is deleted successfully"); return Promise.resolve(); }
  renameLabel(userId: number, labelId: number): Promise<void> { console.log("label is renamed successfully"); return Promise.resolve() }
  updateEmail(userId: number, emailId: number): Promise<void> { console.log("email is updated"); return Promise.resolve(); };
  search(userId: number, searchWord: string): Promise<Email[]> { return Promise.resolve(this.mockEmails); };

  getInbox(userId: number, page: number): Promise<Email[]> {
    return Promise.resolve(this.mockEmails.filter(e => e.type === "INBOX" && !e.isDeleted));
  }
  getSent(userId: number, page: number): Promise<Email[]> {
    return Promise.resolve(this.mockEmails.filter(e => e.type === "SENT" && !e.isDeleted));
  }
  getDraft(userId: number, page: number):Promise<Email[]>{
    return Promise.resolve(this.mockEmails.filter(e => e.type === "DRAFTS" && !e.isDeleted));
  }
  getTrash(userId: number, page: number): Promise<Email[]> {
    return Promise.resolve(this.mockEmails.filter(e => e.isDeleted));
  }
  getLabel(userId: number, labelName: string, page: number): Promise<Email[] >{
    // find label name by labelId
    const label = this.mockLabels.find(l => l.name === labelName);

    if (!label) return Promise.resolve([]);
    return Promise.resolve(this.mockEmails);
  }
}
