import { Component, signal, inject } from '@angular/core';
import { Email, Contact } from '../../service-interface';
import { EmailCollectionComponent } from '../email-collection/email-collection';
import { CommonModule } from '@angular/common';
import { Folders } from '../../folders/folders';
import { FormsModule } from '@angular/forms';
import { ContactCollection } from '../../contact-collection/contact-collection';
import { ComposeComponent } from '../../compose-component/compose-component';
import { RealService } from '../../real-service';
import { PipeFilePreviewerPipe } from '../../pipe-file-previewer-pipe';

@Component({
  selector: 'app-layout',
  standalone: true,

  imports: [CommonModule, EmailCollectionComponent, Folders, FormsModule, ContactCollection, ComposeComponent, PipeFilePreviewerPipe],
  templateUrl: './layout.html',
  styleUrls: ['./layout.css'],
  styles: [`
    .email-modal {
      position: fixed; top: 0; left: 0;
      width: 100vw; height: 100vh;
      display: flex; justify-content: center; align-items: center;
      z-index: 10000;
    }

    .email-modal-overlay {
      position: absolute;
      width: 100%; height: 100%;
      background-color: rgba(0,0,0,0.5);
    }

    .email-modal-content {
      position: relative;
      max-width: 800px;
      width: 90%;
      max-height: 90%;
      overflow-y: auto;
      background: #fff;
      border-radius: 8px;
      z-index: 10001;
      transition: transform 0.3s ease, opacity 0.3s ease;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    }

    .btn-close {
      background: transparent;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
    }
  `]
})
export class LayoutComponent {
  activeFolder: string = 'INBOX';
  selectedContact: Contact | null = null;
  selectedEmail: Email | null = null;
  activeView: 'folders' | 'contacts' = 'folders';
  isComposing: boolean = false;
  emailListRefreshKey: number = 0;
  attach: string = "";
  attachType: string = "";
  to: string = "";
  private service = inject(RealService);
  setActiveView(view: 'folders' | 'contacts') {
    this.activeView = view;
  }

  onContactSelected(contact: Contact) {
    this.selectedContact = contact;
  }

  onContactCleared() {
    this.selectedContact = null;
  }

  onFolderSelected(folder: string) {
    this.activeFolder = folder;
  }

  openEmail(email: Email) {
    this.selectedEmail = email;
  }

  closeEmail() {
    this.attach = "";
    this.attachType = "";
    this.selectedEmail = null;
  }

  composeEmail() {
    this.isComposing = true;
  }

  closeCompose(emailSent: boolean) {
    this.emailListRefreshKey++; // Trigger refresh of email list
    this.isComposing = false;
    if (emailSent) {
      this.activeFolder = this.activeFolder; // Refresh the folder view
    }
  }

  onLabelsChanged() {
    this.emailListRefreshKey++; // Trigger refresh of email list
    this.activeFolder = this.activeFolder; // Refresh the folder view
  }
  download(source: File) {
    // 1. Create a temporary URL for the file object
    // const url = url;

    // // 2. Create a hidden anchor element
    // const link = document.createElement('a');
    // link.href = url;

    // // 3. Trigger the download
    // document.body.appendChild(link);
    // link.click();
    // // 4. Clean up
    // document.body.removeChild(link);
    // window.URL.revokeObjectURL(url);
    //   console.log(String(url))
    // this.urlToFile(String(url), String(url), "")
    // .then((data) => {
    //   const link = document.createElement('a');
    //   link.href = window.URL.createObjectURL(data);
    //   document.body.appendChild(link);
    //   link.click();
    //   window.URL.revokeObjectURL(link.href);
    //   document.body.removeChild(link);
    // })
    //this.service.download(source, dest)
    //.catch(() => {alert("ERROR DOWNLOADING THE ATTACHMENTS")});

    // const url = String(source);

    // // 2. Create a temporary anchor (<a>) element
    // const a = document.createElement('a');
    // a.style.display = 'none'; // Hide the element
    // a.href = url;

    // // 3. Set the download attribute with a desired file name
    // // The `File` object already has a `name` property which is useful here
    // a.download = source.name || 'downloaded-file';

    // // 4. Append the anchor to the document body and trigger a click
    // document.body.appendChild(a);
    // a.click();

    // // 5. Clean up by revoking the object URL and removing the element
    // // This is important to free up memory
    // document.body.removeChild(a);
    // URL.revokeObjectURL(url);

    this.attach = "";
    this.attachType = "";
    if (String(source).endsWith("png") || String(source).endsWith("jpeg") || String(source).endsWith("jpg")) {
      this.attachType = "image/jpg";
    } else if (String(source).endsWith("pdf")) {
      this.attachType = "application/pdf";
    }
    console.log(String(source));
    this.attach = String(source).replaceAll("\\", "/");
  }

  async urlToFile(url: string, filename: string, mimeType: string) {
    // 1. Fetch the data from the URL
    const response = await fetch(url);

    // 2. Convert the response to a Blob
    const blob = await response.blob();

    // 3. Create and return a File object from the Blob
    return new File([blob], filename, { type: mimeType || blob.type });
  }

  edit() {
    if (this.selectedEmail === null) { return; }
    this.selectedEmail.to = this.to.split(",");
    this.service.updateEmail(Number(sessionStorage.getItem("userId")), this.selectedEmail.id, this.selectedEmail.to, this.selectedEmail.from, this.selectedEmail.subject, this.selectedEmail.emailBody, this.selectedEmail.priority)
      .then(() => { console.log("successfully saving the email") })
      .catch(() => { alert("ERROR SAVING THE EMAIL") })
  }

  sendDraft() {
    if (this.selectedEmail === null) { console.log("the selected email is null"); return; }
    this.selectedEmail.to = this.to.split(",").map(e => e.trim());
    this.service.sendDraft(Number(sessionStorage.getItem("userId")), this.selectedEmail.id, this.selectedEmail.to, this.selectedEmail.from, this.selectedEmail.subject, this.selectedEmail.emailBody, this.selectedEmail.priority)
      .then(() => {
        console.log("sent the draft successfully")
      })
      .catch(() => { alert("ERROR SENDING THE DRAFT") });
  }

}
