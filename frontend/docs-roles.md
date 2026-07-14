# Roles and permissions (project baseline)

## Roles
- guest: neautentificat
- user: utilizator autentificat
- admin: utilizator cu drepturi administrative

## Permission matrix
- guest:
  - analyze:use
- user:
  - analyze:use
  - profile:read
  - profile:update
  - sources:save
- admin:
  - toate permisiunile user
  - admin:dashboard:read
  - admin:users:manage
  - admin:content:manage

## Why this now
- stabilim clar ce poate face fiecare rol
- evitam rescrierea autentificarii mai tarziu
- pregateste direct capitolul de "roluri si fluxuri utilizatori" din licenta
