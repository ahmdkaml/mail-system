import { Injectable } from '@angular/core';
import { Contact, Email, label, ServiceInterface, User } from './service-interface';

@Injectable({
  providedIn: 'root',
})
//NOTE THIS CLASS IMPLEMENTATION HAS NOT BEEN FINISHED YET//
export class RealService implements ServiceInterface {

  async createLabel(userId: number, labelName: string): Promise<label> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/folders`,{
        method:'POST',
        headers: {
      'Content-Type': 'application/json'},
      body: JSON.stringify({name:labelName})
      })
      if(!response.ok){
        console.error("Error creating a label for the user");
        throw new Error("Error creating a label for the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }
 async deleteLabel(userId: number, labelId: number): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/folders/${labelId}`,{
        method:'DELETE',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error removing the label of the user");
        throw new Error("Error removing the label of the user");
      }
    }catch(e){
      throw e;
    }
  }
  async renameLabel(userId: number, labelId: number): Promise<void> {
    //the endpoint is not found in the backend
    // try{
    //   const response = await fetch(`http://localhost:8080/api/users/${userId}/folders/${labelId}`,{
    //     method:'DELETE',
    //     headers: {
    //   'Content-Type': 'application/json'},
    //   })
    //   if(!response.ok){
    //     console.error("Error removing the label of the user");
    //     throw new Error("Error removing the label of the user");
    //   }
    // }catch(e){
    //   throw e;
    // }
  }
 async addContact(
    userId: number,
    contactName: string,
    contactEmailsAddresses: string[]
  ): Promise<Contact> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/contacts`,{
        method:'POST',
        headers: {
      'Content-Type': 'application/json'},
      body: JSON.stringify({id:userId, name:contactName, emails:contactEmailsAddresses})
      })
      if(!response.ok){
        console.error("Error adding the contacts of the user");
        throw new Error("Error adding the contacts the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }
 async deleteContact(userId: number, contactId: number): Promise<void> {
   try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/contacts/${contactId}`,{
        method:'DELETE',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error deleting the contacts of the user");
        throw new Error("Error deleting the contacts the user");
      }
    }catch(e){
      throw e;
    }
  }
  async getContact(userId: number): Promise<Contact[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/contacts`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error getting the contacts of the user");
        throw new Error("Error getting the contacts the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }
  async updateContact(userId: number, contact: Contact): Promise<Contact> {
      try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/contacts/${contact.id}`,{
        method:'PUT',
        headers: {
      'Content-Type': 'application/json'},
      body: JSON.stringify(contact)
      })
      if(!response.ok){
        console.error("Error updating the contacts of the user");
        throw new Error("Error updating the contacts the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }
  async sendEmail(
    to: string[],
    fromId: number,
    subject: string,
    emailBody: string,
    priority: number,
    attachments: File[]
  ): Promise<void> {
    try{
      const formData = new FormData();
      to.forEach((data) => {formData.append("to[]", data)});
      formData.append("subject", subject);
      formData.append("emailBody", emailBody);
      formData.append("priority", String(priority));
      attachments.forEach((data) => {formData.append("attachments[]", data)});
      const response = await fetch(`http://localhost:8080/api/users/${fromId}/emails/send`,{
        method:'POST',
        headers: {},
      body: formData
      })
      if(!response.ok){
        console.error("Error sending the email of the user");
        throw new Error("Error sending email the user");
      }
      console.log("email attachment is " + attachments.length);
    }catch(e){
      throw e;
    }
  }
  filter(
    userId: number,
    to: string[],
    from: string,
    subject: string,
    emailBody: string,
    priority: number,
    attachmentsName: string[],
    date: Date,
    folderId: string
  ): Email[] {
    throw new Error('Method not implemented.');
  }
  sortEmails(userId: number, folderId: number, sortingStrategy: 'default' | 'priority'): Email[] {
    throw new Error('Method not implemented.');
  }

  async updateEmail(userId: number, emailId: number, to: string[],
    from: string,
    subject: string,
    emailBody: string,
    priority: number,): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}/draft`,{
        method:'PUT',
        headers: {
      'Content-Type': 'application/json'},
      body:JSON.stringify({to, from, subject, emailBody, priority})
      })
      if(!response.ok){
        console.error("Error updating the email of the user");
        throw new Error("Error updating the email of the user");
      }
    }catch(e){
      throw e;
    }
  }
  async deleteEmail(userId: number, emailId: number, folderId: number): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}`,{
        method:'DELETE',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error updating the contacts of the user");
        throw new Error("Error updating the contacts the user");
      }
    }catch(e){
      throw e;
    }
  }
  async permanentlyDeleteEmail(userId: number, emailId: number): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}/permanent`,{
        method:'DELETE',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error updating the contacts of the user");
        throw new Error("Error updating the contacts the user");
      }
    }catch(e){
      throw e;
    }
  }
  async addToLabel(userId: number, emailId: number, labelId: number): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}/folders/${labelId}/add`,{
        method:'PUT',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error updating the contacts of the user");
        throw new Error("Error updating the contacts the user");
      }
    }catch(e){
      throw e;
    }
  }
  async removeFromLabel(userId: number, emailId: number, labelId: number): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}/folders/${labelId}/remove`,{
        method:'DELETE',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error updating the contacts of the user");
        throw new Error("Error updating the contacts the user");
      }
    }catch(e){
      throw e;
    }
  }
 async restoreFromTrash(userId: number, emailId: number): Promise<void> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}/restore`,{
        method:'PUT',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error restoring from trash");
        throw new Error("Error restoring from trash");
      }
    }catch(e){
      throw e;
    }
  }
  async search(userId: number, query: string, from: string | null, to: string | null, subject: string | null): Promise<Email[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/search?query=${query}&from=${from || ''}&to=${to || ''}&subject=${subject || ''}`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'},
      })
      if(!response.ok){
        console.error("Error searching");
        throw new Error("Error searching");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }
 async registerUser(
    userFirstName: string,
    userLastName: string,
    userAge: number,
    userEmail: string,
    userPassword: string
  ): Promise<void> {
    try{
      const response = await fetch("http://localhost:8080/api/users/register",{
        method:'POST',
        headers: {
      'Content-Type': 'application/json'},
        body:JSON.stringify({firstName:userFirstName, lastName:userLastName, age:userAge, emailAddress:userEmail, password:userPassword})
      })
      if(!response.ok){
        console.error("Error registering the user");
        throw new Error("Error registering the user");
      }
    }catch(e){
      throw e;
    }
  }
  async logInUser(userEmail: string, userPassword: string): Promise<User> {
    try{
      const response = await fetch("http://localhost:8080/api/users/login",{
        method:'POST',
        headers: {
      'Content-Type': 'application/json'},
        body:JSON.stringify({emailAddress:userEmail, password:userPassword})
      })
      if(!response.ok){
        console.error("Error logging in the user");
        throw new Error("Error logging in the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }

   async getInbox(userId: number, page: number): Promise<Email[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/inbox/${page}`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error fetching the inbox for the user");
        throw new Error("Error fetching the inbox for the user");
      }
      const data = await response.json();
      console.log(data.content);
      return data.content;
    }catch(e){
      throw e;
    }
  }
   async getSent(userId: number, page: number): Promise<Email[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/sent/${page}`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error fetching the sent for the user");
        throw new Error("Error fetching the sent for the user");
      }
      const data = await response.json();
      console.log(data.content);
      return data.content;
    }catch(e){
      throw e;
    }
  }
   async getDraft(userId: number, page: number): Promise<Email[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/folders/${"DRAFT"}/emails/0`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error fetching the draft for the user");
        throw new Error("Error fetching the draft for the user");
      }
      const data = await response.json();
      return data.content;
    }catch(e){
      throw e;
    }
  }
  async getTrash(userId: number, page: number): Promise<Email[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/trash/${page}`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error fetching the trash for the user");
        throw new Error("Error fetching the trash for the user");
      }
      const data = await response.json();
      console.log(data.content);
      return data.content;
    }catch(e){
      throw e;
    }
  }
  async getLabel(userId: number,labelName:string, page: number): Promise<Email[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/folders/${labelName}/emails/${page}`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error getting the emails inside the label for the user");
        throw new Error("Error gettin the emails inside the label for the user");
      }
      const data = await response.json();
      return data.content;
    }catch(e){
      throw e;
    }
  }

  async getLabels(userId: number): Promise<label[]> {
    try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/folders`,{
        method:'GET',
        headers: {
      'Content-Type': 'application/json'}
      })
      if(!response.ok){
        console.error("Error getting the labels for the user");
        throw new Error("Error gettin the labels for the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
  }
async saveDraft(userId:number,
    subject: string,
    emailBody: string,
    priority: number):Promise<Email>{
  try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/draft`,{
        method:'POST',
        headers: {
      'Content-Type': 'application/json'},
      body:JSON.stringify({subject, emailBody, priority})
      })
      if(!response.ok){
        console.error("Error saving the draft for the user");
        throw new Error("Error saving the draft for the user");
      }
      const data = await response.json();
      return data;
    }catch(e){
      throw e;
    }
}

async sendDraft(userId:number,
    emailId:number,
    to:string[],
    from:string,
    subject: string,
    emailBody: string,
    priority: number):Promise<void>{
  try{
      const response = await fetch(`http://localhost:8080/api/users/${userId}/emails/${emailId}/send`,{
        method:'PUT',
        headers: {
      'Content-Type': 'application/json'},
      body:JSON.stringify({subject, emailBody, priority, to, from, attachments:null})
      })
      if(!response.ok){
        console.error("Error sending the draft for the user");
        throw new Error("Error sending the draft for the user");
      }
    }catch(e){
      throw e;
    }
}
}
