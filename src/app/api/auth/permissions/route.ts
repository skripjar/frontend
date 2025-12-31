// app/api/auth/permissions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';

interface JwtPayload {
  id: string;
  email: string;
  fullName: string;
  roleId: string;
  companyId: string;
  departmentId: string;
  paketId: string;
  status: boolean;
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Fetching permissions...');

    const cookieStore = await cookies();
    const token = cookieStore.get('accessToken')?.value;

    if (!token) {
      console.log('❌ No token found');
      return NextResponse.json(
        { error: 'Unauthorized', message: 'No token found' },
        { status: 401 }
      );
    }

    console.log('✅ Token found:', token.substring(0, 20) + '...');

    // Decode JWT
    let payload: JwtPayload;
    try {
      const base64Url = token.split('.')[1];
      if (!base64Url) {
        throw new Error('Invalid token format');
      }

      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = Buffer.from(base64, 'base64').toString('utf-8');
      payload = JSON.parse(decoded);
      console.log(payload)
      console.log('✅ JWT decoded:', {
        roleId: payload.roleId,
        email: payload.email,
      });
    } catch (decodeError: any) {
      console.error('❌ JWT decode error:', decodeError.message);
      return NextResponse.json(
        { error: 'Invalid token', message: decodeError.message },
        { status: 401 }
      );
    }

    // Check environment variable
    if (!process.env.API) {
      console.error('❌ API environment variable not set');
      return NextResponse.json(
        { error: 'Configuration error', message: 'API URL not configured' },
        { status: 500 }
      );
    }

    console.log('🌐 Backend API URL:', process.env.API);

    // Fetch role dari backend
    let roleData;
    try {
      console.log(`📡 Fetching role: ${process.env.API}/roles/${payload.roleId}/${payload.companyId}`);
      
      const roleResponse = await fetch(
        `${process.env.API}/roles/${payload.roleId}/${payload.companyId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('📡 Role response status:', roleResponse.status);

      if (!roleResponse.ok) {
        const errorText = await roleResponse.text();
        console.error('❌ Role fetch failed:', errorText);
        throw new Error(`Failed to fetch role: ${roleResponse.status}`);
      }

      roleData = await roleResponse.json();
      console.log('✅ Role data:', roleData);
    } catch (roleError: any) {
      console.error('❌ Role fetch error:', roleError.message);
      return NextResponse.json(
        { error: 'Failed to fetch role', message: roleError.message },
        { status: 500 }
      );
    }

    const roleName = roleData.data.name || roleData.roleName || roleData.role;

    if (!roleName) {
      console.error('❌ Role name not found in response:', roleData);
      return NextResponse.json(
        { error: 'Invalid role data', message: 'Role name not found' },
        { status: 500 }
      );
    }

    console.log('✅ Role name:', roleName);

    // Jika HR_ADMIN, return semua permissions
    if (roleName === 'HR_ADMIN') {
      console.log('✅ User is HR_ADMIN, granting all permissions');
      return NextResponse.json({
        role: roleName,
        permissions: [
          'MEMBER',
          'ROLE',
          'PERMISSION',
          'DEPARTMENT',
          'ABSENSI',
          'SPRINT',
          'KPI',
          'LAPORAN',
          'LANGGANAN',
          'SETTINGS',
        ],
      });
    }

    // Jika bukan HR_ADMIN, fetch permissions dari /member/me
    try {
      console.log(`📡 Fetching permissions: ${process.env.API}/me`);
      
      const permResponse = await fetch(
        `${process.env.API}/member/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('📡 Permissions response status:', permResponse.status);

      if (!permResponse.ok) {
        const errorText = await permResponse.text();
        console.error('❌ Permissions fetch failed:', errorText);
        throw new Error(`Failed to fetch permissions: ${permResponse.status}`);
      }

      const permData = await permResponse.json();
      console.log('✅ Permissions data:', permData.data.permissions);

      return NextResponse.json({
        role: roleName,
        permissions: permData.data.permissions || [],
      });
    } catch (permError: any) {
      console.error('❌ Permissions fetch error:', permError.message);
      return NextResponse.json(
        { error: 'Failed to fetch permissions', message: permError.message },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('❌ Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}
