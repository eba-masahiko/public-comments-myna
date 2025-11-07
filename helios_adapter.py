"""Helios adapter script (wrapper)
This script provides helper commands to create an election, publish a bulletin board, and import ciphertexts
produced by a Helios client. It expects the Helios command-line tools to be installed and available in PATH.

Usage (examples):
  python scripts/helios_adapter.py create-election --title "Demo Election" --slug demo
  python scripts/helios_adapter.py publish-bb --election demo
  python scripts/helios_adapter.py import-ciphertexts --election demo --file ciphertexts.json
Note: This is a wrapper convenience script. Running Helios in production requires reading Helios docs
and configuring keys, trustees, and server components.
"""
import os, sys, json, subprocess, argparse, shutil, tempfile

def run(cmd):
    print('Running:', ' '.join(cmd))
    p = subprocess.run(cmd, check=False, capture_output=True, text=True)
    print('Return', p.returncode)
    if p.stdout:
        print('STDOUT:', p.stdout)
    if p.stderr:
        print('STDERR:', p.stderr)
    return p

def create_election(args):
    # Placeholder: depending on installation, adjust commands and flags
    print('Create election - this will call helios-create-election if available (you must configure helios)')
    cmd = ['helios-create-election', '--title', args.title, '--slug', args.slug]
    return run(cmd)

def publish_bb(args):
    print('Publish bulletin board for election:', args.election)
    cmd = ['helios-publish-bb', '--election', args.election]
    return run(cmd)

def import_ciphertexts(args):
    print('Import ciphertexts JSON into helios (client-side produced ciphertexts)')
    if not os.path.exists(args.file):
        print('File not found:', args.file); return None
    cmd = ['helios-import-ciphertexts', '--election', args.election, '--file', args.file]
    return run(cmd)

def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest='cmd')
    p1 = sub.add_parser('create-election'); p1.add_argument('--title'); p1.add_argument('--slug')
    p2 = sub.add_parser('publish-bb'); p2.add_argument('--election')
    p3 = sub.add_parser('import-ciphertexts'); p3.add_argument('--election'); p3.add_argument('--file')
    args = parser.parse_args()
    if args.cmd == 'create-election': create_election(args)
    elif args.cmd == 'publish-bb': publish_bb(args)
    elif args.cmd == 'import-ciphertexts': import_ciphertexts(args)
    else: parser.print_help()

if __name__ == '__main__': main()