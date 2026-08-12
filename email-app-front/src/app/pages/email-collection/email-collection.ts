import { Component, inject, OnInit, Output, EventEmitter, OnChanges, Input, SimpleChanges, output } from '@angular/core';
import { MockService } from '../../mock-service';
import { Email , label} from '../../service-interface';
import { CommonModule } from '@angular/common';
import { EmailItemComponent } from '../email-item/email-item';
import { SearchComponent, SearchFilter } from "../search/search";
import { SortComponent } from "../sort/sort";
import { RealService } from '../../real-service';

@Component({
  selector: 'app-email-collection',
  standalone: true,
  imports: [CommonModule, EmailItemComponent, SearchComponent, SortComponent],
  templateUrl: './email-collection.html',
  styleUrls: ['./email-collection.css'],
})
export class EmailCollectionComponent implements OnInit, OnChanges {
  private service = inject(RealService);

  private strategy: 'default' | 'priority' = 'default';
  pageNumber: number = 1;
  totalPages: number = 10; // Temp till ahmed implements total page calculation

  emails: Email[] = [];
  selectedEmailIds: Set<number> = new Set<number>();

  userLabels: label[] = [];
  selectedLabelIds: number[] = [];
  showBulkLabelList: boolean = false;
  bulkPendingLabels: string[] = [];

  @Input() activeFolder: string = 'INBOX';
  @Input() refreshKey: number = 0;
  @Output() emailSelected = new EventEmitter<Email>();

  ngOnInit() {
    this.fetchEmails();
    this.service.getLabels(Number(sessionStorage.getItem("userId")))
    .then((data) => {this.userLabels = data; console.log("fetched user labels:", data);})
    .catch(() => {alert("Error in getting user labels")});
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['activeFolder'] &&
      changes['activeFolder'].currentValue !== changes['activeFolder'].previousValue) ||
      (changes['refreshKey'] && changes['refreshKey'].currentValue !== changes['refreshKey'].previousValue)) {
      this.pageNumber = 1; // reset to first page when folder changes
      this.selectedEmailIds.clear();
      this.fetchEmails();
    }
  }

  private fetchEmails() {
    switch (this.activeFolder) {
      case 'INBOX':
        this.service.getInbox(Number(sessionStorage.getItem("userId")), this.pageNumber - 1)
        .then((data) => {this.emails = data; this.onSortChanged(this.strategy); console.log("fetched data:", data);})
        .catch(() => {alert("Error in getting the inbox")});
        break;
      case 'SENT':
        this.service.getSent(Number(sessionStorage.getItem("userId")), this.pageNumber - 1)
        .then((data) => {this.emails = data; this.onSortChanged(this.strategy);})
        .catch(() => {alert("Error in getting the sent")});
        break;
      case 'DRAFTS':
        this.service.getDraft(Number(sessionStorage.getItem("userId")), this.pageNumber - 1)
        .then((data) => {this.emails = data; this.onSortChanged(this.strategy);})
        .catch(() => {alert("Error in getting the drafts")});
        break;
      case 'TRASH':
        this.service.getTrash(Number(sessionStorage.getItem("userId")), this.pageNumber - 1)
        .then((data) => {this.emails = data; this.onSortChanged(this.strategy);})
        .catch(() => {alert("Error in getting the trash")});
        break;
      default:
        // get emails for custom label by label name
        // const labelId = this.service.mockLabels.find(l => l.labelName === this.activeFolder)?.labelId;
        // this.emails = this.service.getLabel(1, labelId!, 1);
        this.service.getLabel(Number(sessionStorage.getItem("userId")), this.activeFolder, this.pageNumber - 1)
        .then((data) => {this.emails = data; this.onSortChanged(this.strategy); console.log("got the emails inside the label successfully")})
        .catch(() => {alert("ERROR IN LOADING THE EMAILS FROM THE LABEL")})
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.pageNumber) {
      this.pageNumber = page;
      this.fetchEmails();
    }
  }

  nextPage() {
    this.goToPage(this.pageNumber + 1);
  }

  prevPage() {
    this.goToPage(this.pageNumber - 1);
  }

  onLabelsUpdated() {
    this.fetchEmails();
    this.loadEmails();
  }

  loadEmails() {
    // this.emails = this.service.mockEmails;
  }

  onEmailSelect(email: Email) {
    this.emailSelected.emit(email);
  }

  onEmailDelete(email: Email) {
    const userId = Number(sessionStorage.getItem("userId"));
    console.log("deleting email:", email);
    this.service.deleteEmail(userId, email.id, 0)
    .then(() => {
      const removalPromise = this.userLabels
      .slice(4) // exclude main labels
      .filter(label => email.labels.includes(label.id))
      .map(label => this.service.removeFromLabel(userId, email.id, label.id));
      Promise.all(removalPromise)
      .then(() => {
        this.fetchEmails();
        console.log("email has been deleted");
      })
      .catch(() => {alert("ERROR removing email from labels during deletion")});
    });
  }

  onEmailRestore(emailId: number) {
    const userId = Number(sessionStorage.getItem("userId"));
    this.service.restoreFromTrash(userId, emailId)
    .then(() => {
      this.fetchEmails();
      this.onSortChanged(this.strategy);
      console.log("email has been restored");
    })
    .catch(() => {alert("ERROR restoring an email")})
  }

  onEmailPermanentDelete(emailId: number) {
    const userId = Number(sessionStorage.getItem("userId"));
    this.service.permanentlyDeleteEmail(userId, emailId)
    .then(() => {
      this.fetchEmails();
      this.onSortChanged(this.strategy);
      console.log("email has been permanently deleted");
    })
    .catch(() => {alert("ERROR permanently deleting an email")})
  }

  onSearch(searchData: SearchFilter) {
    this.service.search(
      Number(sessionStorage.getItem("userId")),
      searchData.query ?? '',
      searchData.from ?? null,
      searchData.to ?? null,
      searchData.subject ?? null
    )
    .then((data) => {this.emails = data; this.onSortChanged(this.strategy);})
    .catch(() => {alert("There is an error searching the emails")});

    // const result = this.service.search(0, searchWord);
    // console.log('Search result for:', searchWord, result);
  }

   onSortChanged(strategy: 'default' | 'priority') {
    console.log('SORT REQUEST FROM FRONT:', strategy);

    if (strategy === 'priority') {
      // Sort by priority (higher priority first)
      this.strategy = 'priority';
      this.emails.sort((a, b) =>{
        if (b.priority === a.priority) {
          return b.id - a.id; // If priorities are equal, sort by emailId
        }
        return b.priority - a.priority;
      });
    }
    else {
      // Default sorting by emailId (assuming higher emailId means more recent)
      this.strategy = 'default';
      this.emails.sort((a, b) => b.id - a.id);
    }
  }

  // Handles emails selection
  onEmailSelectionToggle(emailId: number) {
    if (this.selectedEmailIds.has(emailId)) this.selectedEmailIds.delete(emailId);
    else this.selectedEmailIds.add(emailId);
  }

  onSelectAllToggle() {
    const isCurrentlyAllSelected = this.selectedEmailIds.size === this.emails.length && this.emails.length > 0;
    if (this.selectedEmailIds.size === this.emails.length) this.selectedEmailIds.clear()
    else {
      this.selectedEmailIds.clear();
      this.emails.forEach(email => this.selectedEmailIds.add(email.id));
    }
  }

  onDeleteSelectedEmails() {
    const userId = Number(sessionStorage.getItem("userId"));
    const allPromises: Promise<any>[] = [];

    this.selectedEmailIds.forEach(emailId => {
      if (this.activeFolder === 'TRASH') {
        allPromises.push(this.service.permanentlyDeleteEmail(userId, emailId));
      }
      else {
        const deleteOperation = this.service.deleteEmail(userId, emailId, 0)
          .then(() => {
            const email = this.emails.find(e => e.id === emailId);
            if (email && email.labels) {
              const removalPromises = this.userLabels
                .slice(4) // exclude main labels
                .filter(label => email.labels.includes(label.id))
                .map(label => this.service.removeFromLabel(userId, emailId, label.id));
              return Promise.all(removalPromises).then(() => {});
            }
            return Promise.resolve();
          });
        allPromises.push(deleteOperation);
      }
    });
    Promise.all(allPromises)
      .then(() => {
        this.selectedEmailIds.clear();
        this.fetchEmails();
        console.log("Selected emails have been deleted");
      })
      .catch(() => { alert("ERROR deleting selected emails") });
  }

  onRestoreSelectedEmails() {
    const userId = Number(sessionStorage.getItem("userId"));
    const restorePromises = Array.from(this.selectedEmailIds).map(emailId => {
      return this.service.restoreFromTrash(userId, emailId);
    });
    Promise.all(restorePromises)
    .then(() => {
      this.selectedEmailIds.clear();
      this.fetchEmails();
      console.log("Selected emails have been restored");
    })
    .catch(() => {alert("ERROR restoring selected emails")});
  }

  // bulk label management
  onBulkLabelListToggle() {
    this.showBulkLabelList = !this.showBulkLabelList;
    if (this.showBulkLabelList) this.bulkPendingLabels = [];
  }

  toggleBulkPendingLabel(labelName: string) {
    const index = this.bulkPendingLabels.indexOf(labelName);
    if (index > -1) this.bulkPendingLabels.splice(index, 1); // Remove
    else this.bulkPendingLabels.push(labelName); // Add
  }

  isBulkPendingLabelSelected(labelName: string): boolean {
    return this.bulkPendingLabels.includes(labelName);
  }

  cancelBulkLabelChanges() {
    this.showBulkLabelList = false;
    this.bulkPendingLabels = [];
  }

  applyBulkLabelChanges() {
    const userId = Number(sessionStorage.getItem("userId"));
    const applyPromises: Promise<any>[] = [];

    const selectedLabels = this.userLabels
      .slice(4) // exclude main labels
      .filter(label => this.bulkPendingLabels.includes(label.name));

    const unselectedLabels = this.userLabels
      .slice(4) // exclude main labels
      .filter(label => !this.bulkPendingLabels.includes(label.name));

    Array.from(this.selectedEmailIds).forEach(emailId => {
      const email = this.emails.find(e => e.id === emailId);
      if (!email) return;

      selectedLabels.forEach(label => {
        if (!email.labels.includes(label.id)) {
          applyPromises.push(this.service.addToLabel(userId, emailId, label.id));
        }
      });

      unselectedLabels.forEach(label => {
        if (email.labels.includes(label.id)) {
          applyPromises.push(this.service.removeFromLabel(userId, emailId, label.id));
        }
      });
    });
    Promise.all(applyPromises)
      .then(() => {
        this.selectedEmailIds.clear();
        this.showBulkLabelList = false;
        this.bulkPendingLabels = [];
        this.fetchEmails();
        console.log("Bulk label changes applied successfully");
      })
      .catch(() => { alert("ERROR applying bulk label changes") });
  }

  onRefreshEmails() {
    this.selectedEmailIds.clear();
    this.fetchEmails();
  }
  onEditEmail(email:Email){
    this.service.updateEmail(Number(sessionStorage.getItem("userId")),email.id, email.to, email.from, email.subject, email.emailBody,email.priority)
    .then((data) => {console.log(data)})
    .catch(() => {alert("ERROR UPDATING AN EMAIL")})
  }
}
