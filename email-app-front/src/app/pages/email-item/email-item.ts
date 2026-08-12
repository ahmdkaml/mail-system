import { Component, Input, Output, EventEmitter, inject, OnInit } from '@angular/core';
import { Email, label } from '../../service-interface';
import { CommonModule } from '@angular/common';
import { MockService } from '../../mock-service';
import { ThermometerSnowflakeIcon } from 'lucide-angular';
import { RealService } from '../../real-service';

@Component({
  selector: 'app-email-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './email-item.html',
  styleUrl: './email-item.css',
})
export class EmailItemComponent implements OnInit {
  @Input() email!: Email;
  @Input() activeFolder: string = 'INBOX';
  @Input() isSelected: boolean = false;
  @Output() selectionToggled = new EventEmitter<number>();
  @Output() emailSelected = new EventEmitter<Email>();
  @Output() labelsUpdated = new EventEmitter<void>();
  @Output() emailDeleted = new EventEmitter<number>(); // emit id instead of whole email
  @Output() restoreEmail = new EventEmitter<number>();
  @Output() permanentlyDeleteEmail = new EventEmitter<number>();
  @Output() editEmail = new EventEmitter<void>();
  isHovered = false;
  showLabelList: boolean = false;

  private service = inject(RealService);
  allLabels: label[] = [];

  pendingLabels: string[] = [];
  originalLabels: string[] = [];
  ngOnInit(){
     this.service.getLabels(Number(sessionStorage.getItem("userId")))
    .then((data) => {this.allLabels = data})
  }
  selectEmail() {
    this.emailSelected.emit(this.email);
  }

  toggleSelection(event: Event) {
    event.stopPropagation();
    this.selectionToggled.emit(this.email.id);
  }

  isPendingLabelSelected(labelName: string): boolean {
      return this.pendingLabels.includes(labelName);
  }

  onLabelList(event: MouseEvent) {
    event.stopPropagation();
    this.showLabelList = !this.showLabelList;

    if (this.showLabelList) {
      const currentCustomLabels = this.allLabels
        .slice(4) // exclude main labels
        .filter(label => this.email.labels.includes(label.id))
        .map(label => label.name);
      this.pendingLabels = [...currentCustomLabels];
      this.originalLabels = [...currentCustomLabels];
    }
    console.log("Label list toggled. Current pending labels:", this.pendingLabels);
  }

  togglePendingLabel(labelName: string) {
    const index = this.pendingLabels.indexOf(labelName);
    if (index > -1) {
      this.pendingLabels.splice(index, 1); // Remove
      console.log(`Removed label: ${labelName}`);
    } else {
      this.pendingLabels.push(labelName); // Add
      console.log(`Added label: ${labelName}`);
    }
  }

  applyLabelChanges() {
    const userId = Number(sessionStorage.getItem("userId"));
    const emailId = this.email.id;

    const toAdd = this.pendingLabels.filter(name => !this.originalLabels.includes(name));
    const toRemove = this.originalLabels.filter(name => !this.pendingLabels.includes(name));

    const promises: Promise<any>[] = [];

    toAdd.forEach(labelName => {
      const label = this.allLabels.find(l => l.name === labelName);
      if (label) {
        promises.push(this.service.addToLabel(userId, emailId, label.id));
        console.log(`Scheduling addition of label: ${label.id}`);
      }
    });
    toRemove.forEach(labelName => {
      const label = this.allLabels.find(l => l.name === labelName);
      if (label) {
        promises.push(this.service.removeFromLabel(userId, emailId, label.id));
      }
    });

    Promise.all(promises)
      .then(() => {
        this.labelsUpdated.emit();
        this.showLabelList = false;
        console.log("Labels updated successfully");
      })
      .catch(() => {
        alert("Error updating labels");
      });
  }

  cancelLabelChanges() {
    this.showLabelList = false;
  }
}
