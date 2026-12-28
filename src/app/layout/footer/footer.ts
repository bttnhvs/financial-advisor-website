import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CONTACT, CREDIT_URL, LEGAL_PAGES, SERVICE_GROUPS } from '../../core/site';
import { Icon } from '../../shared/icon/icon';
import { Logo } from '../../shared/logo/logo';
import { Newsletter } from './newsletter';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, NgTemplateOutlet, Logo, Icon, Newsletter],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {
  protected readonly contact = CONTACT;
  protected readonly serviceGroups = SERVICE_GROUPS;
  protected readonly legalPages = LEGAL_PAGES;
  protected readonly creditUrl = CREDIT_URL;
}
