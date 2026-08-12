export interface Email{
  id: number;
  to: string[];
  from: string;
  subject: string;
  emailBody: string;
  priority: 1 | 2 | 3 | 4;
  attachments: File[];
  date: Date;
  type: "INBOX"|"SENT"|"DRAFTS";
  labels: number[];
  isDeleted:boolean;
}

export interface User{
  firstName:string;
  lastName:string;
  age:number;
  userId:number;
  emailAddress:string;
  password:string;
  labels:label[];
}

export interface Contact{
  id:number;
  name:string;
  emails:string[];
}

export interface label{
  id:number;
  name:string;
}

export abstract class ServiceInterface{
  abstract sendEmail(to:string[], fromId:Number, subject:string, emailBody:string, priority:number, attachments:File[]):Promise<void>;
  //POST api/users/{from}/folders/sent/emails         //for every one in the "to" array the method will request this endpoint POST api/users/{to[x]}/folders/inbox/emails
  abstract filter(userId:number, to:string[], from:string, subject:string, emailBody:string, priority:number, attachmentsName:string[], date:Date, folderId:string):Email[];
  //POST api/users/{userId}/folders/{folderId}/filter for user defined labels or POST api/users/{userId}/folders/inbox or sent or draft or trash/filter for system defined folders
  abstract createLabel(userId:number, labelName:string):void;
  //POST api/users/{userId}/folders
  abstract deleteLabel(userId:number, labelId:number):Promise<void>;
  //DELETE api/users/{userId}/folders/{labelId}
  abstract renameLabel(userId:number, labelId:number):Promise<void>;
  //PUT api/users/{userId}/folders/{labelId}
  abstract addContact(userId:number, contactName:string, contactEmailsAddresses:string[]):Promise<Contact>;
  //POST api/users/{userId}/contacts/
  abstract deleteContact(userId:number, contactId:number):Promise<void>;
  //DELETE api/users/{userId}/contacts/{contactId}
  abstract getContact(userId:number):Promise<Contact[]>;
  //GET api/users/{userId}/contacts
  abstract updateContact(userId:number, contact:Contact):Promise<Contact>;
  //PUT api/users/{userId}/contacts/{contact.contactId}
  abstract sortEmails(userId:number, folderId:number, sortingStrategy:"default"|"priority"|"sender"|"receiver"|"subject"):Email[];
  //POST api/users/{userId}/folders/{foldersId}/emails/sort for labels and POST api/users/{userId}/folders/inbox or sent or trash or draft/emails/sort for system defined folders
  abstract getInbox(userId:number, page:number):Promise<Email[]>;
  abstract getSent(userId:number, page:number):Promise<Email[]>;
  abstract getDraft(userId:number, page:number):Promise<Email[]>;
  abstract getTrash(userId:number, page:number):Promise<Email[]>;
  abstract getLabel(userId:number,labelName:string, page:number):Promise<Email[]>;
  //GET api/users/{userId}/folders/{folderId} for labels and it may be GET api/users/{userId}/folders/inbox or sent or draft or trash for one of the system defined folders
  abstract deleteEmail(userId:number, emailId:number, folderId:number):Promise<void>;
  //DELETE api/users/{userId}/folders/{folderId} for labels and it may be DELETE api/users/{userId}/folders/inbox or sent or draft or trash for one of the system defined folders
  abstract permanentlyDeleteEmail(userId:number, emailId:number):Promise<void>;
  //DELETE api/users/{userId}/emails/{emailId}/permanent
  abstract addToLabel(userId:number, emailId:number, labelId:number):Promise<void>;
  //POST api/users/{userId}/folders/{labelId}/emails/{emailId}
  abstract removeFromLabel(userId:number, emailId:number, labelId:number):void;
  //DELETE api/users/{userId}/folders/{labelId}/emails/{emailId}
  abstract restoreFromTrash(userId:number, emailId:number):Promise<void>;
  //POST api/users/{userId}/folders/trash/emails/restore
  abstract registerUser(userFirstName:string,userLastName:string, userAge:number, userEmail:string, userPassword:string):Promise<void>;
  //POST api/users
  abstract logInUser(userEmail:string, userPassword:string):Promise<User>;
  //POST api/users/register  -----> I made it as a post request to avoid the insecure get request
  abstract updateEmail(userId:number, emailId:number, to: string[],
    from: string,
    subject: string,
    emailBody: string,
    priority: number,):Promise<void>;
  //PUT api/users/{userId}/folders/draft/emails/{emailId}  since the draft is the only place where emails can be updated
  abstract search(userId:number, query:string, from:string | null, to:string | null, subject:string | null):Promise<Email[]>;
  //POST api/user/{userId}/search
  abstract getLabels(userId:number):Promise<label[]>
}
