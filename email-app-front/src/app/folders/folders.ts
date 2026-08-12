import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceInterface , label} from '../service-interface';
import { MockService } from '../mock-service';
import { RealService } from '../real-service';

@Component({
  selector: 'app-folders',
  imports: [CommonModule, FormsModule],
  templateUrl: './folders.html',
  styleUrl: './folders.css',
})
export class Folders implements OnInit{
  @Input() activeFolder: string = 'INBOX';
  @Output() folderChange = new EventEmitter<string>();
  @Output() createEmail = new EventEmitter<void>();
  @Output() labelsChanged = new EventEmitter<void>();

  private service = inject(RealService);

  allFolders: string[] = ['INBOX', 'SENT', 'DRAFTS', 'TRASH'];
  labels: label[] = [];

  showLabelInput: boolean = false;
  newLabelName: string = '';
  labelErrorMessage: string = '';

  activeLabelMenu: number | null = null;
  menuPosition = { x: '0px', y: '0px' };

  showRenameInput: boolean = false;
  labelToRename: label | null = null;
  renameLabelName: string = ''

  showDeleteConfirm: boolean = false;
  labelToDelete: label | null = null;

  ngOnInit() {
    this.loadLabels();
  }

  // load User labels
  private loadLabels() {
    this.service.getLabels(Number(sessionStorage.getItem("userId")))
      .then((data) => {
        // Filter out system folders immediately
        const systemFolders = ['INBOX', 'SENT', 'DRAFTS', 'TRASH', 'DRAFT'];
        this.labels = data.filter(l => !systemFolders.includes(l.name));
        console.log("successfully got the labels for the user");
      })
      .catch(() => { alert("ERROR getting the labels for the user") });
  }

  // Folder selection handler
  onSelectFolder(selectedFolder: string) {
    this.folderChange.emit(selectedFolder);
    this.activeLabelMenu = null;
  }
  onSelectLabel(selectedLabel: label) {
    this.folderChange.emit(selectedLabel.name);
    this.activeLabelMenu = null;
  }

  // Add new label handlers
  onAddLabel() {
    this.activeLabelMenu = null;
    this.showLabelInput = true;
  }
  confirmAddLabel() {
    this.labelErrorMessage = '';

    if (!this.newLabelName.trim()) {
      this.labelErrorMessage = 'Label name cannot be empty.';
      return;
    }

    if (this.labels.find(l => l.name.toLowerCase() === this.newLabelName.toLowerCase())) {
      this.labelErrorMessage = 'Label name already exists.';
    }
    else {
      this.service.createLabel(Number(sessionStorage.getItem("userId")), this.newLabelName)
      .then((data) => {
          console.log("label created successfully");
          this.labelsChanged.emit();
          this.loadLabels();
      })
      .catch(() => {alert("ERROR CREATING A LABEL")})
      this.cancelAddLabel();
    }
  }
  cancelAddLabel() {
    this.newLabelName = '';
    this.showLabelInput = false;
    this.labelErrorMessage = '';
  }

  // menu handlers
  onOpenLabelMenu(event: MouseEvent, label: label) {
    event.stopPropagation();
    if (this.activeLabelMenu === label.id) {
      this.activeLabelMenu = null;
      return;
    }

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.menuPosition = { x: rect.right + '5px', y: rect.top + '-5px' };

    this.activeLabelMenu = label.id;
  }

  // Rename label handlers
  onRenameLabel(label: label) {
    this.activeLabelMenu = null;
    this.showRenameInput = true;
    this.labelToRename = label;
    this.renameLabelName = label.name;
  }
  confirmRenameLabel() {
    if (this.labelToRename && this.renameLabelName) {
      this.labelToRename.name = this.renameLabelName;
      this.service.renameLabel(1, this.labelToRename.id);
      this.labelsChanged.emit();
      this.loadLabels();
      this.cancelRenameLabel();
    }
  }
  cancelRenameLabel() {
    this.labelToRename = null;
    this.renameLabelName = '';
    this.showRenameInput = false;
  }

  // Delete label handlers
  onDeleteLabel(label: label) {
    this.activeLabelMenu = null;
    this.showDeleteConfirm = true;
    this.labelToDelete = label;
  }
  confirmDeleteLabel() {
    if (this.labelToDelete) {
      this.service.deleteLabel(Number(sessionStorage.getItem("userId")), this.labelToDelete.id)
      .then(() => {
        console.log("label is deleted successfully");
        this.labelsChanged.emit();
        this.loadLabels();
      })
      .catch(() => {alert("ERROR IN DELETING THE LABEL")});
      if (this.activeFolder === this.labelToDelete.name) {
        this.onSelectFolder('INBOX');
      }
      this.cancelDeleteLabel();
    }
  }
  cancelDeleteLabel() {
    this.labelToDelete = null;
    this.showDeleteConfirm = false;
  }

  // handels email creation
  onCreateEmail() {
    this.createEmail.emit();
  }
}
