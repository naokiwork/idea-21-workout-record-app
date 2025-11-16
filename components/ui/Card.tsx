import type { PropsWithChildren } from 'react';
import clsx from 'clsx';

export function Card(props: PropsWithChildren<{ className?: string }>) {
  return <div className={clsx('rounded border bg-white', props.className)}>{props.children}</div>;
}

export function CardHeader(props: PropsWithChildren<{ className?: string }>) {
  return <div className={clsx('px-4 py-2 border-b font-semibold', props.className)}>{props.children}</div>;
}

export function CardBody(props: PropsWithChildren<{ className?: string }>) {
  return <div className={clsx('px-4 py-3', props.className)}>{props.children}</div>;
}

