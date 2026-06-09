'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  User,
  Shield,
  Link2,
  Tags,
  Download,
  Upload,
  Palette,
  RefreshCw,
  ChevronRight,
  Eye,
  Database,
  Key,
} from 'lucide-react';

const settingsSections = [
  {
    title: 'Account',
    items: [
      { icon: User, label: 'Profile', description: 'Name, email, timezone', href: '/settings/profile' },
      { icon: Shield, label: 'Security', description: 'Password, 2FA, sessions', href: '/settings/security' },
    ],
  },
  {
    title: 'Banking',
    items: [
      { icon: Link2, label: 'Connections', description: '2 connected institutions', href: '/settings/connections', badge: '2' },
      { icon: RefreshCw, label: 'Sync Settings', description: 'Auto-sync frequency, retry rules', href: '/settings/sync' },
    ],
  },
  {
    title: 'Budget',
    items: [
      { icon: Tags, label: 'Categories', description: 'Manage categories & groups', href: '/settings/categories' },
      { icon: Database, label: 'Rules Engine', description: 'Auto-categorization rules', href: '/settings/rules' },
      { icon: Eye, label: 'Visibility', description: 'Show/hide accounts from budget or net worth', href: '/settings/visibility' },
    ],
  },
  {
    title: 'Data',
    items: [
      { icon: Download, label: 'Export', description: 'Download your data as CSV', href: '/settings/export' },
      { icon: Upload, label: 'Import', description: 'Import from CSV or other budgeting apps', href: '/settings/import' },
      { icon: Database, label: 'Backup', description: 'Create or restore a backup', href: '/settings/backup' },
    ],
  },
  {
    title: 'Appearance',
    items: [
      { icon: Palette, label: 'Theme', description: 'Light, dark, or system', href: '/settings/theme' },
    ],
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Settings</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">Manage your preferences</p>
      </div>

      {settingsSections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {section.items.map((item) => (
                <button
                  key={item.label}
                  className="flex items-center w-full py-3 first:pt-0 last:pb-0 text-left hover:bg-surface-0 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-md bg-surface-2 mr-3">
                    <item.icon className="w-4 h-4 text-ink-tertiary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-ink-primary">{item.label}</span>
                      {'badge' in item && item.badge && (
                        <Badge variant="neutral">{item.badge}</Badge>
                      )}
                    </div>
                    <p className="text-2xs text-ink-tertiary">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-disabled ml-2" />
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Danger zone */}
      <Card>
        <CardHeader>
          <CardTitle className="text-negative">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ink-primary">Reset all data</p>
              <p className="text-2xs text-ink-tertiary">Delete all transactions, accounts, and budget data</p>
            </div>
            <Button variant="ghost" size="sm" className="text-negative hover:text-negative hover:bg-negative/10">
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}