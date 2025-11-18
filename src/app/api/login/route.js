import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Faltan email o password' },
        { status: 400 }
      );
    }
    const base = process.env.USERS_API_BASE;
    console.log(`${base}/users/users?email=${encodeURIComponent(
      email
    )}&password=${encodeURIComponent(password)}`)
    const url = `${base}/users/users?email=${encodeURIComponent(
      email
    )}&password=${encodeURIComponent(password)}`;

    const res = await fetch(url);

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Usuario o Contraseña incorrectos' },
        { status: 500 }
      );
    }

    const users = await res.json();

    if (!Array.isArray(users) || users.length === 0) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    const user = users[0];

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Error interno en login' },
      { status: 500 }
    );
  }
}
