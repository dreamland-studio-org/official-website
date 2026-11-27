export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';

import { prisma } from '@/lib/prisma';
import { getSessionFromToken, SESSION_COOKIE_NAME } from '@/lib/session';
import { validateEmail, validateUsername } from '@/lib/validation';

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { slug: rawSlug } = await context.params;
  const slug = rawSlug?.trim();

  if (!slug) {
    return NextResponse.json({ error: 'missing_slug' }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { account_id: slug },
      select: {
        account_id: true,
        username: true,
        email: true,
        emailVerified: true,
        avatar: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'user_not_found' }, { status: 404 });
    }

    return NextResponse.json({
      user_id: user.account_id,
      username: user.username,
      email: user.email,
      email_verified: user.emailVerified,
      avatar: user.avatar ?? null,
      created_at: user.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('[users slug] unexpected error', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { slug: rawSlug } = await context.params;
  const slug = rawSlug?.trim();

  if (!slug) {
    return NextResponse.json({ error: 'missing_slug' }, { status: 400 });
  }

  try {
    const sessionToken = extractSessionToken(request.headers.get('authorization'))
      ?? request.cookies.get(SESSION_COOKIE_NAME)?.value
      ?? undefined;
    const session = await getSessionFromToken(sessionToken);

    if (!session) {
      return NextResponse.json({ error: '尚未登入' }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, account_id: true },
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'user_not_found' }, { status: 404 });
    }

    if (currentUser.account_id !== slug) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const updateData: { username?: string; email?: string; avatar?: string | null } = {};
    const incomingUsername = typeof body.username === 'string' ? body.username.trim() : undefined;
    const incomingEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : undefined;
    const incomingAvatar = typeof body.avatar === 'string' ? body.avatar.trim() : body.avatar;

    if (incomingUsername !== undefined) {
      if (!validateUsername(incomingUsername)) {
        return NextResponse.json(
          { error: '使用者名稱必須為 3-32 個字母、數字或符號 _ . -' },
          { status: 400 },
        );
      }
      updateData.username = incomingUsername;
    }

    if (incomingEmail !== undefined) {
      if (!validateEmail(incomingEmail)) {
        return NextResponse.json({ error: '請輸入有效的 Email' }, { status: 400 });
      }
      updateData.email = incomingEmail;
    }

    if (incomingAvatar !== undefined) {
      if (incomingAvatar === null || incomingAvatar === '') {
        updateData.avatar = null;
      } else if (typeof incomingAvatar === 'string') {
        updateData.avatar = incomingAvatar;
      } else {
        return NextResponse.json({ error: 'avatar 必須為字串或 null' }, { status: 400 });
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: '缺少可更新欄位' }, { status: 400 });
    }

    if (updateData.username || updateData.email) {
      const conflict = await prisma.user.findFirst({
        where: {
          id: { not: currentUser.id },
          OR: [
            ...(updateData.username ? [{ username: updateData.username }] : []),
            ...(updateData.email ? [{ email: updateData.email }] : []),
          ],
        },
        select: { username: true, email: true },
      });

      if (conflict) {
        if (updateData.username && conflict.username === updateData.username) {
          return NextResponse.json({ error: '帳號已被使用' }, { status: 409 });
        }
        if (updateData.email && conflict.email === updateData.email) {
          return NextResponse.json({ error: 'Email 已被使用' }, { status: 409 });
        }
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: currentUser.id },
      data: updateData,
      select: {
        account_id: true,
        username: true,
        email: true,
        emailVerified: true,
        avatar: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: '更新成功',
      user_id: updatedUser.account_id,
      username: updatedUser.username,
      email: updatedUser.email,
      email_verified: updatedUser.emailVerified,
      avatar: updatedUser.avatar ?? null,
      created_at: updatedUser.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('[users patch] unexpected error', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

function extractSessionToken(headerValue: string | null) {
  if (!headerValue) return null;
  const [scheme, token] = headerValue.split(' ');
  if (!scheme || !token) return null;
  const normalized = scheme.toLowerCase();
  if (normalized !== 'bearer' && normalized !== 'session') return null;
  return token.trim();
}
