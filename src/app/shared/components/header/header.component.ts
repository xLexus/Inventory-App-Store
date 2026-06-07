import { Component, inject, Input, OnInit } from '@angular/core';
import { UtilsService } from 'src/app/services/utils-service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: false
})
export class HeaderComponent implements OnInit {
  @Input() title!: string
  @Input() backButton!: string
  @Input() isModal!: boolean
  utilsSrv = inject(UtilsService)


  constructor() { }

  ngOnInit() { }

  onClick() {
    this.utilsSrv.dismissModal()
  }

}
