import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockService } from '../mock-service';
import { Email, User } from '../service-interface';
import { RealService } from '../real-service';

@Component({
  selector: 'app-compose-component',
  imports: [CommonModule, FormsModule ],
  templateUrl: './compose-component.html',
  styleUrl: './compose-component.css',
})
export class ComposeComponent {
  @Output() closeCompose = new EventEmitter<boolean>();
  @Input() email!: Email | null;
  private service = inject(RealService);

  to: string = this.email?.to.join(",") ?? '';
  from: string = this.email?.to.join(",") ?? '' // currentUser.userEmailAddress;
  subject: string = this.email?.to.join(",") ?? '';
  body: string = this.email?.to.join(",") ?? '';
  priority: 1 | 2 | 3 | 4  = this.email?.priority?? 1;
  attachments: File[] = [];

  validSend():boolean {
    return !(this.subject === '' && this.body === '' && this.attachments.length === 0);
  }
  onFilesSelected(files: FileList | null): void {
    if (files) {
      // 1. Convert the FileList to an array using Array.from() or the spread operator
      const filesArray = Array.from(files); //
      // or const filesArray = [...files];

      // 2. Push all elements into the existing array (or assign them)
      // If you want to replace the current list with the new selection:
      this.attachments = filesArray;

      // If you want to add the new selection to existing files:
      // this.selectedFiles.push(...filesArray); // The spread syntax works with push()

      console.log(this.attachments);
    }
  }
  sendEmail() {
    this.service.sendEmail(
      this.to.split(',').map(email => email.trim()),
      Number(sessionStorage.getItem("userId")),
      this.subject,
      this.body,
      this.priority,
      this.attachments
    ).then(() => {console.log("email is sent successfully"); console.log("length of attachments is " + this.attachments.length)})
    .catch(() => {alert("ERROR SENDING THE EMAIL")});
    this.closeCompose.emit(true);
  }

  closeComposer() {
    this.service.saveDraft(Number(sessionStorage.getItem("userId")), this.subject, this.body, this.priority);
    this.closeCompose.emit(false);
  }
}
