import { google, gmail_v1 } from 'googleapis';

export interface GmailMessage {
  id: string;
  threadId: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  snippet: string;
  body: string;
  date: string;
  labelIds: string[];
  isRead: boolean;
  isStarred?: boolean;
  isDraft?: boolean;
  isTrash?: boolean;
  folder?: string;
}

function getGmailClient(accessToken: string, refreshToken?: string): gmail_v1.Gmail {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  auth.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  return google.gmail({ version: 'v1', auth });
}

function parseHeaders(headers: gmail_v1.Schema$MessagePartHeader[]): {
  from: string; fromName: string; to: string; subject: string; date: string;
} {
  const get = (name: string) => headers.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value || '';
  const fromRaw = get('From');
  const fromMatch = fromRaw.match(/^(.+?)\s*<(.+)>$/);
  return {
    from: fromMatch ? fromMatch[2] : fromRaw,
    fromName: fromMatch ? fromMatch[1].replace(/"/g, '').trim() : fromRaw.split('@')[0],
    to: get('To'),
    subject: get('Subject'),
    date: get('Date'),
  };
}

function decodeBody(payload: gmail_v1.Schema$MessagePart): string {
  if (payload.body?.data) {
    return Buffer.from(payload.body.data, 'base64url').toString('utf-8');
  }
  if (payload.parts) {
    const textPart = payload.parts.find(p => p.mimeType === 'text/plain');
    const htmlPart = payload.parts.find(p => p.mimeType === 'text/html');
    const part = textPart || htmlPart;
    if (part?.body?.data) {
      return Buffer.from(part.body.data, 'base64url').toString('utf-8');
    }
    for (const p of payload.parts) {
      const result = decodeBody(p);
      if (result) return result;
    }
  }
  return '';
}

export async function fetchEmails(
  accessToken: string,
  maxResults = 20,
  refreshToken?: string,
  folder = 'inbox'
): Promise<GmailMessage[]> {
  try {
    const gmail = getGmailClient(accessToken, refreshToken);
    
    // Map folder query to Gmail labelIds
    let labelIds: string[] = ['INBOX'];
    if (folder === 'starred') {
      labelIds = ['STARRED'];
    } else if (folder === 'sent') {
      labelIds = ['SENT'];
    } else if (folder === 'drafts') {
      labelIds = ['DRAFT'];
    } else if (folder === 'trash') {
      labelIds = ['TRASH'];
    }

    const list = await gmail.users.messages.list({
      userId: 'me',
      maxResults,
      labelIds,
    });
    if (!list.data.messages) return [];
    
    const messages = await Promise.all(
      list.data.messages.map(async (msg) => {
        try {
          const detail = await gmail.users.messages.get({
            userId: 'me',
            id: msg.id!,
            format: 'full',
          });
          const headers = detail.data.payload?.headers || [];
          const parsed = parseHeaders(headers);
          
          const labels = detail.data.labelIds || [];
          const isStarred = labels.includes('STARRED');
          const isDraft = labels.includes('DRAFT');
          const isTrash = labels.includes('TRASH');
          let mappedFolder = 'inbox';
          if (labels.includes('SENT')) mappedFolder = 'sent';
          else if (isDraft) mappedFolder = 'drafts';
          else if (isTrash) mappedFolder = 'trash';

          return {
            id: detail.data.id || '',
            threadId: detail.data.threadId || '',
            ...parsed,
            snippet: detail.data.snippet || '',
            body: decodeBody(detail.data.payload || {}),
            labelIds: labels,
            isRead: !labels.includes('UNREAD'),
            isStarred,
            isDraft,
            isTrash,
            folder: mappedFolder,
          };
        } catch {
          return null;
        }
      })
    );
    return messages.filter(Boolean) as GmailMessage[];
  } catch (error: any) {
    console.error('Gmail API fetchEmails failed:', error?.message);
    throw error;
  }
}

export async function sendEmail(
  accessToken: string,
  to: string,
  subject: string,
  body: string,
  from?: string,
  refreshToken?: string
): Promise<string> {
  const gmail = getGmailClient(accessToken, refreshToken);
  const mimeMessage = [
    `To: ${to}`,
    from ? `From: ${from}` : '',
    `Subject: ${subject}`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    '',
    body,
  ].filter(Boolean).join('\r\n');
  
  const encodedMessage = Buffer.from(mimeMessage)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  
  const result = await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: encodedMessage },
  });
  return result.data.id || '';
}

export async function getThread(accessToken: string, threadId: string, refreshToken?: string): Promise<GmailMessage[]> {
  const gmail = getGmailClient(accessToken, refreshToken);
  const thread = await gmail.users.threads.get({
    userId: 'me',
    id: threadId,
    format: 'full',
  });
  return (thread.data.messages || []).map((msg: any) => {
    const headers = msg.payload?.headers || [];
    const parsed = parseHeaders(headers);
    const labels = msg.labelIds || [];
    const isStarred = labels.includes('STARRED');
    const isDraft = labels.includes('DRAFT');
    const isTrash = labels.includes('TRASH');
    let mappedFolder = 'inbox';
    if (labels.includes('SENT')) mappedFolder = 'sent';
    else if (isDraft) mappedFolder = 'drafts';
    else if (isTrash) mappedFolder = 'trash';

    return {
      id: msg.id || '',
      threadId: msg.threadId || '',
      ...parsed,
      snippet: msg.snippet || '',
      body: decodeBody(msg.payload || {}),
      labelIds: labels,
      isRead: !labels.includes('UNREAD'),
      isStarred,
      isDraft,
      isTrash,
      folder: mappedFolder,
    };
  });
}
