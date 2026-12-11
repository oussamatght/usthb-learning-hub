/* =====================================================================
   SYS02 Lab — script.js
   A bilingual (English / Arabic) learning platform for the SYS02 TPs.

   HOW THIS FILE IS ORGANISED
     1. Content helpers   : tiny functions used to write lessons (H, P, CODE…)
     2. SRC               : every C program used in the lessons
     3. LESSONS           : the lessons themselves (home, TP1, TP2, TP3…)
     4. GLOSSARY          : technical terms
     5. Rendering engine  : turns lesson data into HTML, quizzes, search…
     6. Widgets           : argv visualiser, permission calculator, byte counter…
     7. Simulators        : a fake Linux terminal for programs and for disks
     8. Start-up          : language, theme, routing

   Every piece of text is a pair  [English, Arabic].
   To add a lesson later, copy one object of the LESSONS array and edit it.
   ===================================================================== */
'use strict';

/* ---------------------------------------------------------------------
   1. CONTENT HELPERS
   Each helper returns a small "block" object. The renderer turns blocks
   into HTML. Bilingual text = [en, ar]. A plain string = same in both.
   --------------------------------------------------------------------- */
const H     = (en, ar) => ({ t: 'h2', txt: [en, ar] });           // section title
const H3    = (en, ar) => ({ t: 'h3', txt: [en, ar] });           // sub-title
const P     = (en, ar) => ({ t: 'p', txt: [en, ar] });            // paragraph
const UL    = (...items) => ({ t: 'ul', items });                 // bullet list of [en, ar]
const OL    = (...items) => ({ t: 'ol', items });                 // numbered list
const CODE  = (code, lang = 'c', title = '') => ({ t: 'code', code, lang, title });
const OUT   = (code, title) => CODE(code, 'out', title || ['Terminal output', 'ما يظهر في الطرفية']);
const NOTE  = (kind, en, ar) => ({ t: 'note', kind, txt: [en, ar] }); // kind: info | tip | warn | danger
const DET   = (en, ar, ...blocks) => ({ t: 'details', txt: [en, ar], blocks });
const TABLE = (head, ...rows) => ({ t: 'table', head, rows });
const CARDS = (...items) => ({ t: 'cards', items });              // {i, t:[en,ar], d:[en,ar], href}
const FLOW  = (...steps) => ({ t: 'flow', steps });               // [titleEn, titleAr, subEn, subAr]
const STACK = (...layers) => ({ t: 'stack', layers });            // [en, ar, tagEn, tagAr, color]
const QUIZ  = (title, ...items) => ({ t: 'quiz', title, items });
const Q     = (kind, q, opts, answer, exp, code) => ({ kind, q, opts, answer, exp, code });
const TF    = (q, isTrue, exp, code) => Q('tf', q, [['True', 'صحيح'], ['False', 'خطأ']], isTrue ? 0 : 1, exp, code);
const REVEAL = (q, a, code, lang) => ({ t: 'reveal', q, a, code, lang: lang || 'c' });
const CMP   = (before, after, changes, titles) => ({ t: 'compare', before, after, changes, titles });
const WIDGET = (name, opts = {}) => ({ t: 'widget', name, opts });
const REF   = (o) => Object.assign({ t: 'ref' }, o);
const HTML  = (en, ar) => ({ t: 'html', txt: [en, ar] });         // raw HTML block

/* ---------------------------------------------------------------------
   2. SRC — all C programs (String.raw keeps "\n" exactly as written)
   --------------------------------------------------------------------- */
const SRC = {};

SRC.hello1 = String.raw`#include <stdio.h>

void main(void){
    printf("Bonjour\n");
}`;

SRC.hello1fixed = String.raw`#include <stdio.h>

int main(void)          /* main must return an int */
{
    printf("Bonjour\n");
    return 0;           /* 0 = "everything went well" */
}`;

SRC.hello2 = String.raw`#include <stdio.h>

int main(int argc, char *argv[]){
    if (argc > 1)
        printf("Bonjour %s\n", argv[1]);
    else
        printf("Bonjour Inconnu!\n");
    return 0;
}`;

SRC.hello3 = String.raw`#include <stdio.h>

int main(int argc, char *argv[])
{
    if (argc > 1) {
        /* argv[0] is the program name, so the names start at index 1 */
        for (int i = 1; i < argc; i++)
            printf("Bonjour %s\n", argv[i]);
    } else {
        printf("Bonjour Inconnu!\n");
    }
    return 0;
}`;

SRC.tp1exo2 = String.raw`#include <stdio.h>

int main(int argc, char *argv[])
{
    /* argv[0] = program name, argc - 1 = number of USER arguments */
    printf("Bonjour Je suis le programme %s et j'ai %d argument(s)\n",
           argv[0], argc - 1);

    if (argc > 1) {
        printf("Voici mes arguments:\n");
        for (int i = 1; i < argc; i++)
            printf("argument %d: %s\n", i, argv[i]);
    }
    return 0;
}`;

SRC.existFile = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>          /* access(), F_OK */

int main(int argc, char *argv[])
{
    if (argc != 2) {                        /* exactly one file name expected */
        fprintf(stderr, "Usage: %s <file>\n", argv[0]);
        return EXIT_FAILURE;
    }

    if (access(argv[1], F_OK) == 0)         /* 0 = the file exists */
        printf("File: %s exists\n", argv[1]);
    else                                    /* -1 = it does not (or error) */
        printf("File: %s does not exist\n", argv[1]);

    return EXIT_SUCCESS;
}`;

SRC.accessAll = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int main(int argc, char *argv[])
{
    if (argc != 2) {
        fprintf(stderr, "Usage: %s <file>\n", argv[0]);
        return EXIT_FAILURE;
    }
    if (access(argv[1], F_OK) == -1) {
        printf("%s does not exist\n", argv[1]);
        return EXIT_FAILURE;
    }
    printf("read    : %s\n", access(argv[1], R_OK) == 0 ? "yes" : "no");
    printf("write   : %s\n", access(argv[1], W_OK) == 0 ? "yes" : "no");
    printf("execute : %s\n", access(argv[1], X_OK) == 0 ? "yes" : "no");

    /* flags can be combined: is it readable AND writable? */
    if (access(argv[1], R_OK | W_OK) == 0)
        printf("=> readable AND writable\n");
    return EXIT_SUCCESS;
}`;

SRC.printcharOrig = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <fcntl.h>

int main(int argc, char *argv[]) {
    char buf;
    int fd;
    if(argc == 1)
        printf("Manque d'arguments!\nUsage: %s [filename] ...\n", argv[0]);
    else {
        fd = open(argv[1], O_RDONLY);
        if (fd == -1)
            printf("Le fichier %s n'existe pas !\n", argv[1]);
        else {
            if(read(fd, &buf, 1) != 0) write(1, &buf, 1);
            printf("\n");
            close(fd);
        }
    }
    return EXIT_SUCCESS;
}`;

SRC.printchar = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>          /* read, write, close */
#include <fcntl.h>           /* open, O_RDONLY     */

int main(int argc, char *argv[])
{
    char buf;
    int fd;
    ssize_t n;

    if (argc == 1) {
        printf("Manque d'arguments!\nUsage: %s [filename] ...\n", argv[0]);
        return EXIT_FAILURE;
    }

    fd = open(argv[1], O_RDONLY);
    if (fd == -1) {
        perror(argv[1]);             /* prints the REAL reason of the error */
        return EXIT_FAILURE;
    }

    n = read(fd, &buf, 1);           /* read ONE byte */
    if (n == -1)
        perror("read");
    else if (n == 1)
        write(1, &buf, 1);           /* 1 = standard output (the screen) */

    printf("\n");
    close(fd);
    return EXIT_SUCCESS;
}`;

SRC.catSimple = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <fcntl.h>

int main(int argc, char *argv[])
{
    char buf;
    int fd;
    ssize_t n;
    int status = EXIT_SUCCESS;

    if (argc == 1) {
        fprintf(stderr, "Manque d'arguments!\nUsage: %s [filename] ...\n", argv[0]);
        return EXIT_FAILURE;
    }

    for (int i = 1; i < argc; i++) {           /* every file, in order       */
        fd = open(argv[i], O_RDONLY);
        if (fd == -1) {
            perror(argv[i]);                    /* "x: No such file or ..."   */
            status = EXIT_FAILURE;
            continue;                           /* go on with the next file   */
        }
        while ((n = read(fd, &buf, 1)) > 0)     /* stops at 0 (EOF) or -1     */
            write(1, &buf, 1);
        if (n == -1) {                          /* e.g. argv[i] is a folder   */
            perror(argv[i]);
            status = EXIT_FAILURE;
        }
        close(fd);
    }
    return status;
}`;

SRC.catFast = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <fcntl.h>
#include <errno.h>

#define BUF_SIZE 4096

/* write ALL n bytes, even if write() writes fewer bytes at a time */
static int write_all(int fd, const char *buf, size_t n)
{
    size_t done = 0;
    while (done < n) {
        ssize_t w = write(fd, buf + done, n - done);
        if (w == -1) {
            if (errno == EINTR) continue;   /* interrupted by a signal: retry */
            return -1;                      /* real error */
        }
        done += (size_t) w;                 /* maybe only part was written */
    }
    return 0;
}

int main(int argc, char *argv[])
{
    char buf[BUF_SIZE];
    int status = EXIT_SUCCESS;

    for (int i = 1; i < argc; i++) {
        int fd = open(argv[i], O_RDONLY);
        if (fd == -1) { perror(argv[i]); status = EXIT_FAILURE; continue; }

        ssize_t n;
        while ((n = read(fd, buf, sizeof buf)) > 0) {   /* up to 4096 bytes */
            if (write_all(1, buf, (size_t) n) == -1) {
                perror("write");
                status = EXIT_FAILURE;
                break;
            }
        }
        if (n == -1) { perror(argv[i]); status = EXIT_FAILURE; }
        close(fd);
    }
    return status;
}`;

SRC.taille = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <fcntl.h>

int main(int argc, char *argv[])
{
    char buf;
    int fd;
    long taille;
    ssize_t n;
    int status = EXIT_SUCCESS;

    if (argc == 1) {
        fprintf(stderr, "Manque d'arguments!\nUsage: %s fichier ...\n", argv[0]);
        return EXIT_FAILURE;
    }

    for (int i = 1; i < argc; i++) {
        fd = open(argv[i], O_RDONLY);
        if (fd == -1) {
            perror(argv[i]);                 /* adequate error message */
            status = EXIT_FAILURE;
            continue;
        }
        taille = 0;
        while ((n = read(fd, &buf, 1)) > 0)
            taille++;                        /* one byte read = +1 */

        if (n == -1) {
            perror(argv[i]);
            status = EXIT_FAILURE;
        } else {
            printf("%s : %ld octet(s)\n", argv[i], taille);
        }
        close(fd);
    }
    return status;
}`;

SRC.creatOrig = String.raw`#include <stdio.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <fcntl.h>
#include <stdlib.h>

int main(int argc, char *argv[]) {
    int fd;
    if (argc != 2) {
        printf("Usage: %s <File name#>\n", argv[0]);
        exit(1);
    }
    mode_t mode = S_IRUSR | S_IWUSR | S_IXUSR | S_IRGRP | S_IWGRP | S_IROTH | S_IWOTH;
    fd = open(argv[1], O_WRONLY | O_EXCL | O_CREAT, mode);
    if (fd == -1) {
        perror("open");
        exit(-1);
    }
    return EXIT_SUCCESS;
}`;

SRC.creat = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <fcntl.h>
#include <unistd.h>          /* close() */

int main(int argc, char *argv[])
{
    int fd;

    if (argc != 2) {
        printf("Usage: %s <File name>\n", argv[0]);
        exit(EXIT_FAILURE);
    }

    /* user: rwx   group: rw-   others: rw-   =>  0766 (before umask) */
    mode_t mode = S_IRUSR | S_IWUSR | S_IXUSR
                | S_IRGRP | S_IWGRP
                | S_IROTH | S_IWOTH;

    /* create the file, but FAIL if it already exists (O_EXCL) */
    fd = open(argv[1], O_WRONLY | O_EXCL | O_CREAT, mode);
    if (fd == -1) {
        perror("open");              /* 2nd run: "open: File exists" */
        exit(EXIT_FAILURE);
    }

    close(fd);                       /* NEW: always close what you open */
    return EXIT_SUCCESS;
}`;

SRC.attributsOrig = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <pwd.h>

int main(int argc, char *argv[]) {
    struct stat StatusBuffer;
    if (stat(argv[1], &StatusBuffer) == -1) {
        perror(argv[1]);
        exit(1);
    }
    printf("Nom de fichier : %s\n",argv[1]);
    printf("Droits d'accès (mode octal) : %o\n",StatusBuffer.st_mode & 0777);
    if (S_ISREG(StatusBuffer.st_mode)) {
        printf("%s est un fichier régulier\n", argv[1]);
    } else if (S_ISDIR(StatusBuffer.st_mode)) {
        printf("%s est un répertoire\n", argv[1]);
    };
    printf ("Les droits d'accès de USER en mode symbolique sont :");
    printf ("%c", StatusBuffer.st_mode & S_IRUSR ? 'r' : '-');
    printf ("%c", StatusBuffer.st_mode & S_IWUSR ? 'w' : '-');
    printf ("%c\n", StatusBuffer.st_mode & S_IXUSR ? 'x' : '-');
    printf("Owner: %s\n",getpwuid(StatusBuffer.st_uid)->pw_name);
    printf("Taille: %ld\n",StatusBuffer.st_size);
    return EXIT_SUCCESS;
}`;

SRC.attributs = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <pwd.h>

int main(int argc, char *argv[])
{
    struct stat StatusBuffer;

    if (argc != 2) {                                   /* NEW: check argc first */
        fprintf(stderr, "Usage: %s <file>\n", argv[0]);
        return EXIT_FAILURE;
    }
    if (stat(argv[1], &StatusBuffer) == -1) {
        perror(argv[1]);
        return EXIT_FAILURE;
    }

    printf("Nom de fichier : %s\n", argv[1]);
    printf("Droits d'acces (mode octal) : %o\n", StatusBuffer.st_mode & 0777);

    if (S_ISREG(StatusBuffer.st_mode))
        printf("%s est un fichier regulier\n", argv[1]);
    else if (S_ISDIR(StatusBuffer.st_mode))
        printf("%s est un repertoire\n", argv[1]);

    printf("Les droits d'acces de USER en mode symbolique sont : ");
    printf("%c",   (StatusBuffer.st_mode & S_IRUSR) ? 'r' : '-');
    printf("%c",   (StatusBuffer.st_mode & S_IWUSR) ? 'w' : '-');
    printf("%c\n", (StatusBuffer.st_mode & S_IXUSR) ? 'x' : '-');

    struct passwd *pw = getpwuid(StatusBuffer.st_uid); /* NEW: may be NULL */
    if (pw != NULL)
        printf("Owner: %s\n", pw->pw_name);
    else
        printf("Owner: %u\n", (unsigned) StatusBuffer.st_uid);

    printf("Taille: %lld\n", (long long) StatusBuffer.st_size);
    return EXIT_SUCCESS;
}`;

SRC.lsl = String.raw`#define _DEFAULT_SOURCE     /* makes S_ISSOCK etc. visible even with -std=c11 */
#include <stdio.h>
#include <stdlib.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <pwd.h>
#include <grp.h>
#include <time.h>

/* first letter shown by ls -l */
static char file_type(mode_t m)
{
    if (S_ISREG(m))  return '-';     /* regular file      */
    if (S_ISDIR(m))  return 'd';     /* directory         */
    if (S_ISCHR(m))  return 'c';     /* character device  */
    if (S_ISBLK(m))  return 'b';     /* block device      */
    if (S_ISFIFO(m)) return 'p';     /* named pipe        */
    if (S_ISSOCK(m)) return 's';     /* socket            */
    return '?';
}

int main(int argc, char *argv[])
{
    struct stat sb;

    if (argc != 2) {
        fprintf(stderr, "Usage: %s <file>\n", argv[0]);
        return EXIT_FAILURE;
    }
    if (stat(argv[1], &sb) == -1) {
        perror(argv[1]);
        return EXIT_FAILURE;
    }

    /* 1) type + the 9 permission letters */
    char perms[11];
    perms[0] = file_type(sb.st_mode);
    perms[1] = (sb.st_mode & S_IRUSR) ? 'r' : '-';
    perms[2] = (sb.st_mode & S_IWUSR) ? 'w' : '-';
    perms[3] = (sb.st_mode & S_IXUSR) ? 'x' : '-';
    perms[4] = (sb.st_mode & S_IRGRP) ? 'r' : '-';
    perms[5] = (sb.st_mode & S_IWGRP) ? 'w' : '-';
    perms[6] = (sb.st_mode & S_IXGRP) ? 'x' : '-';
    perms[7] = (sb.st_mode & S_IROTH) ? 'r' : '-';
    perms[8] = (sb.st_mode & S_IWOTH) ? 'w' : '-';
    perms[9] = (sb.st_mode & S_IXOTH) ? 'x' : '-';
    perms[10] = '\0';
    printf("%s ", perms);

    /* 2) number of hard links */
    printf("%lu ", (unsigned long) sb.st_nlink);

    /* 3) owner and group: names if possible, numbers otherwise */
    struct passwd *pw = getpwuid(sb.st_uid);
    struct group  *gr = getgrgid(sb.st_gid);
    if (pw) printf("%s ", pw->pw_name); else printf("%u ", (unsigned) sb.st_uid);
    if (gr) printf("%s ", gr->gr_name); else printf("%u ", (unsigned) sb.st_gid);

    /* 4) size in bytes */
    printf("%lld ", (long long) sb.st_size);

    /* 5) last modification date, e.g. "Dec 10 14:32" */
    char date[64];
    struct tm *tm = localtime(&sb.st_mtime);
    if (tm != NULL && strftime(date, sizeof date, "%b %d %H:%M", tm) > 0)
        printf("%s ", date);
    else
        printf("? ");

    /* 6) the name */
    printf("%s\n", argv[1]);
    return EXIT_SUCCESS;
}`;

SRC.cpOrig = String.raw`/* your original version: usage "cp [dest] [src]" */
int main(int argc, char *argv[])
{
    char buf;
    int src, des;
    mode_t mode = S_IRUSR | S_IWUSR | S_IRGRP | S_IWGRP | S_IROTH;

    if (argc != 3) printf("Manque d'arguments!\nUsage cp [dest] [src]\n");
    else {
        src = open(argv[2], O_RDONLY);
        if (src == -1) printf("Le fichier %s n'existe pas ! \n", argv[2]);
        else {
            des = open(argv[1], O_CREAT | O_WRONLY | O_TRUNC, mode);
            while (read(src, &buf, 1) != 0) write(des, &buf, 1);
            close(src);
            close(des);
        }
    }
    return EXIT_SUCCESS;
}`;

SRC.cp = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <fcntl.h>
#include <errno.h>
#include <sys/types.h>
#include <sys/stat.h>

#define BUF_SIZE 4096

/* write ALL n bytes (write() may write fewer bytes than asked) */
static int write_all(int fd, const char *buf, size_t n)
{
    size_t done = 0;
    while (done < n) {
        ssize_t w = write(fd, buf + done, n - done);
        if (w == -1) {
            if (errno == EINTR) continue;
            return -1;
        }
        done += (size_t) w;
    }
    return 0;
}

int main(int argc, char *argv[])
{
    int src, dst;
    ssize_t n;
    char buf[BUF_SIZE];
    mode_t mode = S_IRUSR | S_IWUSR | S_IRGRP | S_IROTH;   /* 0644 before umask */

    if (argc != 3) {
        fprintf(stderr, "Usage: %s <source> <destination>\n", argv[0]);
        return EXIT_FAILURE;
    }

    /* 1) open the SOURCE (argv[1]) for reading - first! */
    src = open(argv[1], O_RDONLY);
    if (src == -1) {
        perror(argv[1]);
        return EXIT_FAILURE;
    }

    /* 2) open the DESTINATION (argv[2]): create it, or empty it if it exists */
    dst = open(argv[2], O_WRONLY | O_CREAT | O_TRUNC, mode);
    if (dst == -1) {
        perror(argv[2]);
        close(src);
        return EXIT_FAILURE;
    }

    /* 3) copy block by block until read() returns 0 (end of file) */
    while ((n = read(src, buf, sizeof buf)) > 0) {
        if (write_all(dst, buf, (size_t) n) == -1) {
            perror(argv[2]);
            close(src);
            close(dst);
            return EXIT_FAILURE;
        }
    }
    if (n == -1) {
        perror(argv[1]);
        close(src);
        close(dst);
        return EXIT_FAILURE;
    }

    /* 4) close both files */
    close(src);
    if (close(dst) == -1) {
        perror(argv[2]);
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}`;

SRC.listdirOrig = String.raw`int opt, r=0, f=0;
while ((opt = getopt(argc, argv, "rf")) != -1) {
    switch (opt) {
        case 'r': r=1; break;
        case 'f': f=1; break;
    }
}
if (argc==optind)        /* no directory given */
{ argc++; argv[optind]="."; }

DIR *dir = opendir(argv[optind]);
if (dir == NULL) {
    printf("Error, Directory does not exist\n");
    return 1;
}
struct dirent *entry;
while ((entry = readdir(dir)) != NULL) {
    if (!r && !f) printf("%s\n", entry->d_name);
    else {
        if (f) { if (entry->d_type == DT_REG) printf("%s\n", entry->d_name); }
        if (r) { if (entry->d_type == DT_DIR) printf("%s\n", entry->d_name); }
    }
}
closedir(dir);`;

SRC.listdir1 = String.raw`#include <stdio.h>
#include <stdlib.h>
#include <dirent.h>          /* DIR, opendir, readdir, closedir */

int main(int argc, char *argv[])
{
    /* no argument => current directory "." */
    const char *path = (argc > 1) ? argv[1] : ".";

    DIR *dir = opendir(path);               /* open the directory */
    if (dir == NULL) {
        perror(path);                       /* e.g. "x: No such file or directory" */
        return EXIT_FAILURE;
    }

    struct dirent *entry;
    while ((entry = readdir(dir)) != NULL)  /* one entry per call, NULL at the end */
        printf("%s\n", entry->d_name);

    closedir(dir);                          /* release the directory stream */
    return EXIT_SUCCESS;
}`;

SRC.listdir2 = String.raw`#define _DEFAULT_SOURCE   /* DT_DIR, DT_REG, getopt visible even with -std=c11 */
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>          /* getopt, optind */
#include <dirent.h>
#include <sys/stat.h>

/* d_type can be DT_UNKNOWN on some filesystems: then we ask lstat() */
static int entry_type(const char *dirpath, const struct dirent *e)
{
    if (e->d_type != DT_UNKNOWN)
        return e->d_type;

    char full[4096];
    struct stat sb;
    snprintf(full, sizeof full, "%s/%s", dirpath, e->d_name);
    if (lstat(full, &sb) == -1)   return DT_UNKNOWN;
    if (S_ISDIR(sb.st_mode))      return DT_DIR;
    if (S_ISREG(sb.st_mode))      return DT_REG;
    return DT_UNKNOWN;
}

int main(int argc, char *argv[])
{
    int opt, r = 0, f = 0;

    /* "rf" = the options we accept: -r and -f (no value after them) */
    while ((opt = getopt(argc, argv, "rf")) != -1) {
        switch (opt) {
        case 'r': r = 1; break;             /* only directories   */
        case 'f': f = 1; break;             /* only regular files */
        default:                            /* '?' = unknown option */
            fprintf(stderr, "Usage: %s [-r] [-f] [directory]\n", argv[0]);
            return EXIT_FAILURE;
        }
    }

    /* after getopt, argv[optind] is the first NON-option argument */
    const char *path = (optind < argc) ? argv[optind] : ".";

    DIR *dir = opendir(path);
    if (dir == NULL) {
        perror(path);
        return EXIT_FAILURE;
    }

    struct dirent *entry;
    while ((entry = readdir(dir)) != NULL) {
        if (!r && !f) {                     /* no option: show everything */
            printf("%s\n", entry->d_name);
            continue;
        }
        int type = entry_type(path, entry);
        if (r && type == DT_DIR) printf("%s\n", entry->d_name);
        if (f && type == DT_REG) printf("%s\n", entry->d_name);
    }
    closedir(dir);
    return EXIT_SUCCESS;
}`;

SRC.signals = String.raw`#include <stdio.h>
#include <signal.h>
#include <unistd.h>

void handler(int sig)
{
    /* keep handlers tiny; write() is safe here, printf() is not guaranteed to be */
    write(1, "Signal received!\n", 17);
    (void) sig;
}

int main(void)
{
    signal(SIGINT, handler);          /* Ctrl+C will now call handler() */
    printf("My PID is %d. Press Ctrl+C...\n", getpid());
    pause();                          /* sleep until a signal arrives */
    printf("pause() returned, bye.\n");
    return 0;
}`;

SRC.writeAll = String.raw`/* write() may write FEWER bytes than requested (pipes, signals, full disk...).
   This helper loops until all n bytes are written. */
static int write_all(int fd, const char *buf, size_t n)
{
    size_t done = 0;
    while (done < n) {
        ssize_t w = write(fd, buf + done, n - done);
        if (w == -1) {
            if (errno == EINTR) continue;   /* interrupted: try again */
            return -1;                      /* real error             */
        }
        done += (size_t) w;
    }
    return 0;
}`;

SRC.readLoop = String.raw`ssize_t n;
char buf[4096];

while ((n = read(fd, buf, sizeof buf)) > 0) {
    /* n bytes are now in buf: use them */
}
if (n == -1)
    perror("read");      /* error */
/* here n == 0 : end of file reached normally */`;

/* ---------------------------------------------------------------------
   3. LESSONS
   Each lesson: { id, icon, title:[en,ar], lead:[en,ar], blocks:[...] }
   --------------------------------------------------------------------- */
const LESSONS = [];

/* ============================ HOME ============================ */
LESSONS.push({
  id: 'home', icon: '🏠',
  title: ['Home — Welcome to SYS02 Lab', 'الرئيسية — مرحبًا بك في مختبر SYS02'],
  short: ['Home', 'الرئيسية'],
  lead: ['Your personal platform to understand the Operating Systems TPs (USTHB · L3 ACAD · SYS02), from zero to confident.',
         'منصتك الشخصية لفهم الأعمال التطبيقية لمادة أنظمة التشغيل (USTHB · L3 ACAD · SYS02) من الصفر إلى الإتقان.'],
  blocks: [
    H('What you will learn', 'ماذا ستتعلم؟'),
    CARDS(
      { i: '🐧', href: '#tp1', t: ['TP1 — C under Linux', 'TP1 — لغة C تحت Linux'], d: ['Terminal, gcc, executables, main(), argc and argv.', 'الطرفية، gcc، الملفات التنفيذية، main()، argc و argv.'] },
      { i: '📂', href: '#tp2a', t: ['TP2 Part I — System calls', 'TP2 الجزء 1 — استدعاءات النظام'], d: ['access, open, read, write, close; programs printchar, cat, taille.', 'access وopen وread وwrite وclose؛ برامج printchar وcat وtaille.'] },
      { i: '🗂️', href: '#tp2b', t: ['TP2 Part II — Files & directories', 'TP2 الجزء 2 — الملفات والمجلدات'], d: ['creat, umask, stat, ls -l, cp, opendir/readdir, getopt.', 'creat، umask، stat، ls -l، cp، opendir/readdir، getopt.'] },
      { i: '💽', href: '#tp3', t: ['TP3 — Partitioning & mounting', 'TP3 — التقسيم والتركيب'], d: ['Partitions, filesystems, mkfs, mount, umount, fdisk — with a safe simulator.', 'الأقسام، أنظمة الملفات، mkfs، mount، umount، fdisk — مع محاكٍ آمن.'] },
      { i: '📘', href: '#syscalls', t: ['System calls reference', 'مرجع استدعاءات النظام'], d: ['Prototype, header, parameters, return value and mistakes for each function.', 'النموذج، الملف الرأسي، المعاملات، القيمة المُرجَعة والأخطاء لكل دالة.'] },
      { i: '⌨️', href: '#commands', t: ['Linux commands', 'أوامر Linux'], d: ['Every command used in the TPs, explained with examples.', 'كل الأوامر المستعملة في الأعمال التطبيقية مشروحة بأمثلة.'] },
      { i: '🎯', href: '#practice', t: ['Practice', 'تمارين'], d: ['Quizzes, predict-the-output, find-the-error and coding exercises.', 'اختبارات، توقّع المخرجات، اكتشف الخطأ وتمارين برمجة.'] },
      { i: '📝', href: '#exam', t: ['Past exam (Test TP 2023/2024)', 'امتحان سابق (اختبار 2023/2024)'], d: ['The real practical test solved line by line, its MCQ, the answer-key traps, and extra exam-style training.', 'الاختبار التطبيقي الحقيقي محلولًا سطرًا بسطر، أسئلة الاختيار، فخاخ التصحيح، وتدريب إضافي بأسلوب الامتحان.'] },
      { i: '🧪', href: '#testing', t: ['Where to test my programs', 'أين أجرّب برامجي؟'], d: ['WSL, Ubuntu, virtual machines, VS Code — plus an in-browser practice terminal.', 'WSL، Ubuntu، الآلات الافتراضية، VS Code — مع طرفية تدريب داخل المتصفح.'] },
      { i: '🩺', href: '#fixes', t: ['Technical corrections', 'تصحيحات تقنية'], d: ['Mistakes found in the TP code and how to fix them.', 'الأخطاء الموجودة في شيفرات الـ TP وكيفية إصلاحها.'] }
    ),

    H('The big picture', 'الصورة الكاملة'),
    P(`An <b>operating system</b> (OS) is the software that sits between your programs and the hardware. Your C programs never touch the disk directly: they <b>ask the kernel</b> through <b>system calls</b> such as <code>open()</code> or <code>read()</code>. TP1 teaches you to write and run programs, TP2 to talk to the kernel about files, and TP3 to prepare disks so the kernel can store files on them.`,
      `<b>نظام التشغيل</b> هو البرنامج الذي يقع بين برامجك والعتاد. برامج C التي تكتبها لا تلمس القرص مباشرة أبدًا: إنها <b>تطلب من النواة (kernel)</b> عبر <b>استدعاءات النظام</b> مثل <code>open()</code> أو <code>read()</code>. يعلّمك TP1 كتابة البرامج وتشغيلها، وTP2 التخاطب مع النواة بخصوص الملفات، وTP3 تحضير الأقراص لكي تخزّن النواة الملفات عليها.`),
    STACK(
      ['Your programs: hello, cat, cp, listdir…', 'برامجك: hello، cat، cp، listdir…', 'TP1 · TP2', 'TP1 · TP2', '#1d6fe0'],
      ['C library (libc): printf, fopen, opendir, getopt…', 'مكتبة C (libc): printf، fopen، opendir، getopt…', 'man 3', 'man 3', '#2f7fe8'],
      ['System calls: open, read, write, close, stat…', 'استدعاءات النظام: open، read، write، close، stat…', 'the door to the kernel · man 2', 'باب الدخول إلى النواة · man 2', '#0f766e'],
      ['Linux kernel: processes, files, filesystems (ext2, ext3, vfat)', 'نواة Linux: العمليات، الملفات، أنظمة الملفات (ext2، ext3، vfat)', 'TP3', 'TP3', '#334155'],
      ['Hardware: CPU, RAM, disk, USB key', 'العتاد: المعالج، الذاكرة، القرص، مفتاح USB', '', '', '#1f2937']
    ),

    H('How to use this website', 'كيف تستعمل هذا الموقع؟'),
    OL(
      ['Follow the lessons in order using the sidebar or the <b>Previous / Next</b> buttons at the bottom.', 'اتبع الدروس بالترتيب باستعمال القائمة الجانبية أو زرَّي <b>السابق / التالي</b> في الأسفل.'],
      ['Click the <b>+</b> boxes to open detailed explanations only when you need them.', 'اضغط على المربعات <b>+</b> لفتح الشروحات المفصّلة عند الحاجة فقط.'],
      ['Copy any code with the <b>Copy</b> button and try it in a real Linux terminal (see “Where to test”).', 'انسخ أي شيفرة بزر <b>نسخ</b> وجرّبها في طرفية Linux حقيقية (راجع «أين أجرّب برامجي؟»).'],
      ['Play with the simulators: the practice terminal and the virtual USB disk never touch your real computer.', 'جرّب المحاكيات: طرفية التدريب ومفتاح USB الافتراضي لا يلمسان حاسوبك الحقيقي أبدًا.'],
      ['Answer the quizzes: you get instant feedback and an explanation.', 'أجب عن الاختبارات: ستحصل على تصحيح فوري مع شرح.']
    ),
    NOTE('tip', `<b>Shortcuts:</b> press <kbd>/</kbd> to search, use the <b>عربي / English</b> button to switch language and 🌙 for dark mode. Your language, theme and progress are saved in this browser.`,
      `<b>اختصارات:</b> اضغط <kbd>/</kbd> للبحث، واستعمل زر <b>عربي / English</b> لتغيير اللغة و🌙 للوضع الليلي. تُحفظ اللغة والمظهر وتقدّمك في هذا المتصفح.`),
    NOTE('danger', `<b>Safety first (TP3):</b> formatting and partitioning erase data permanently. Never practise on your personal USB key or on your computer's disk. Use the simulator in TP3, then a virtual machine with a disposable virtual disk.`,
      `<b>السلامة أولًا (TP3):</b> التهيئة (الفرمتة) والتقسيم يمحوان البيانات نهائيًا. لا تتدرّب أبدًا على مفتاح USB الشخصي ولا على قرص حاسوبك. استعمل المحاكي في TP3، ثم آلة افتراضية بقرص افتراضي يمكن التخلص منه.`)
  ]
});

/* ============================ TP1 ============================ */
LESSONS.push({
  id: 'tp1', icon: '🐧',
  title: ['TP1 — C Programming under Linux', 'TP1 — البرمجة بلغة C تحت Linux'],
  short: ['TP1 — C under Linux', 'TP1 — لغة C تحت Linux'],
  lead: ['Goal: write, compile and run C programs in a Linux terminal, and pass arguments to them with argc and argv.',
         'الهدف: كتابة برامج C وترجمتها وتشغيلها في طرفية Linux، وتمرير معاملات إليها عبر argc و argv.'],
  blocks: [
    H('A. The basics: Linux, terminal, compilation', 'أ. الأساسيات: Linux، الطرفية، الترجمة'),
    CARDS(
      { i: '🐧', t: ['Linux', 'Linux'], d: ['An operating system, like Windows. It manages the hardware and runs programs. Ubuntu is a popular version (a “distribution”).', 'نظام تشغيل مثل Windows. يدير العتاد ويشغّل البرامج. Ubuntu إصدار شائع منه (يُسمّى «توزيعة»).'] },
      { i: '⌨️', t: ['Terminal & shell', 'الطرفية و الـ shell'], d: ['A window where you type commands instead of clicking. The program that reads and runs your commands is the shell (usually bash).', 'نافذة تكتب فيها الأوامر بدل النقر. البرنامج الذي يقرأ أوامرك وينفّذها يُسمّى الـ shell (غالبًا bash).'] },
      { i: '📄', t: ['C source file', 'الملف المصدري C'], d: ['A text file with C code that humans can read, e.g. hello.c. The processor cannot run it directly.', 'ملف نصي فيه شيفرة C يقرؤها الإنسان، مثل hello.c. لا يستطيع المعالج تنفيذه مباشرة.'] },
      { i: '⚙️', t: ['Compilation', 'الترجمة (Compilation)'], d: ['Translating the C source into machine code (binary instructions) the processor understands.', 'تحويل شيفرة C إلى لغة الآلة (تعليمات ثنائية) التي يفهمها المعالج.'] },
      { i: '🛠️', t: ['GCC', 'GCC'], d: ['The GNU Compiler Collection: the C compiler of Linux. It reads hello.c and produces an executable.', 'مجموعة مترجمات GNU: مترجم لغة C في Linux. يقرأ hello.c وينتج ملفًا تنفيذيًا.'] },
      { i: '🚀', t: ['Executable', 'الملف التنفيذي'], d: ['The result of compilation (e.g. hello). It contains machine code and runs with ./hello.', 'ناتج الترجمة (مثل hello). يحتوي على لغة الآلة ويُشغَّل بالأمر ./hello.'] }
    ),
    FLOW(['hello.c', 'hello.c', 'source (text)', 'ملف مصدري (نص)'],
         ['gcc', 'gcc', 'compiler', 'المترجم'],
         ['hello', 'hello', 'executable (binary)', 'ملف تنفيذي (ثنائي)'],
         ['./hello', './hello', 'run it', 'التشغيل'],
         ['Bonjour', 'Bonjour', 'output', 'المخرجات']),
    TABLE([['', ''], ['Source code', 'الشيفرة المصدرية'], ['Executable', 'الملف التنفيذي']],
      [['Content', 'المحتوى'], ['C text', 'نص بلغة C'], ['Machine code (binary)', 'لغة الآلة (ثنائي)']],
      [['Who reads it', 'من يقرؤه'], ['Humans (you)', 'الإنسان (أنت)'], ['The processor (CPU)', 'المعالج']],
      [['Example', 'مثال'], '<code>hello.c</code>', '<code>hello</code>'],
      [['Created by', 'يُنشأ بواسطة'], ['You, with an editor (gedit, VS Code…)', 'أنت، بمحرر نصوص (gedit، VS Code…)'], ['gcc', 'gcc']],
      [['Can you run it?', 'هل يمكن تشغيله؟'], ['No', 'لا'], ['Yes: <code>./hello</code>', 'نعم: <code>./hello</code>']]),

    H3('The TP1 commands, word by word', 'أوامر TP1 كلمة بكلمة'),
    CODE(String.raw`mkdir TP1             # make a directory (folder) named TP1
cd TP1                # change directory: go inside TP1
gedit hello.c         # open (or create) hello.c in the gedit editor
gcc hello.c -o hello  # compile hello.c and name the output executable "hello"
./hello               # run the program "hello" found in the current folder`, 'bash', 'Terminal'),
    TABLE([['Word', 'الكلمة'], ['Meaning', 'المعنى']],
      ['<code>mkdir</code>', ['<b>m</b>a<b>k</b>e <b>dir</b>ectory: creates a new folder.', 'اختصار make directory: ينشئ مجلدًا جديدًا.']],
      ['<code>TP1</code>', ['The name of the folder to create (an argument of mkdir).', 'اسم المجلد المراد إنشاؤه (معامل للأمر mkdir).']],
      ['<code>cd</code>', ['<b>c</b>hange <b>d</b>irectory: moves you into another folder. <code>cd ..</code> goes up one level, <code>cd</code> alone goes home.', 'اختصار change directory: ينقلك إلى مجلد آخر. <code>cd ..</code> يصعد مستوى واحدًا، و<code>cd</code> وحده يعيدك إلى المجلد الشخصي.']],
      ['<code>gcc</code>', ['The C compiler program.', 'برنامج مترجم لغة C.']],
      ['<code>hello.c</code>', ['The input: the source file to compile.', 'المُدخل: الملف المصدري المراد ترجمته.']],
      ['<code>-o hello</code>', ['<b>o</b>utput: the name of the executable. Without <code>-o</code>, gcc names it <code>a.out</code>.', 'اختصار output: اسم الملف التنفيذي. بدون <code>-o</code> يسمّيه gcc باسم <code>a.out</code>.']],
      ['<code>./</code>', ['“In the current folder”. <code>.</code> means the current directory and <code>/</code> separates folder and file.', '«في المجلد الحالي». النقطة <code>.</code> تعني المجلد الحالي و<code>/</code> تفصل بين المجلد والملف.']],
      ['<code>hello</code>', ['The program to execute.', 'البرنامج المراد تنفيذه.']]),
    NOTE('info', `<b>Why must I type <code>./hello</code> and not just <code>hello</code>?</b> For safety, the shell only looks for programs in the folders listed in the <code>PATH</code> variable (like <code>/usr/bin</code>). Your current folder is not in <code>PATH</code>, so <code>hello</code> alone gives <i>command not found</i>. <code>./hello</code> gives the exact location.`,
      `<b>لماذا يجب كتابة <code>./hello</code> وليس <code>hello</code> فقط؟</b> لأسباب أمنية، لا يبحث الـ shell عن البرامج إلا في المجلدات المذكورة في المتغير <code>PATH</code> (مثل <code>/usr/bin</code>). مجلدك الحالي ليس في <code>PATH</code>، لذلك كتابة <code>hello</code> وحدها تعطي <i>command not found</i>. أما <code>./hello</code> فتحدد المكان بدقة.`),
    NOTE('tip', `<code>~</code> means your home directory (<code>/home/your_name</code>). <code>mkdir ~/TP1</code> creates TP1 in your home wherever you are. <code>pwd</code> prints where you are and <code>ls</code> lists the files.`,
      `الرمز <code>~</code> يعني مجلدك الشخصي (<code>/home/your_name</code>). الأمر <code>mkdir ~/TP1</code> ينشئ TP1 في مجلدك الشخصي أينما كنت. الأمر <code>pwd</code> يعرض مكانك الحالي و<code>ls</code> يعرض الملفات.`),

    H('B. The main() function', 'ب. الدالة main()'),
    P(`Every C program starts running at <code>main()</code>. Its return value is the <b>exit status</b> given back to the shell: <code>0</code> means success, any other value means a problem. You can see it with <code>echo $?</code> right after running a program.`,
      `يبدأ تنفيذ كل برنامج C من الدالة <code>main()</code>. القيمة التي تُرجعها هي <b>حالة الخروج</b> التي تُعاد إلى الـ shell: <code>0</code> تعني النجاح، وأي قيمة أخرى تعني وجود مشكلة. يمكنك رؤيتها بالأمر <code>echo $?</code> مباشرة بعد تشغيل البرنامج.`),
    CODE(String.raw`int main(void)                     /* receives NO arguments                 */
int main(int argc, char *argv[])   /* receives the command-line arguments   */`, 'c', ['Two standard forms of main', 'الشكلان القياسيان لـ main']),
    TABLE([['Form', 'الشكل'], ['Receives arguments?', 'هل يستقبل معاملات؟'], ['Use it when…', 'استعمله عندما…']],
      ['<code>int main(void)</code>', ['No', 'لا'], ['The program never needs words from the command line.', 'لا يحتاج البرنامج أي كلمات من سطر الأوامر.']],
      ['<code>int main(int argc, char *argv[])</code>', ['Yes', 'نعم'], ['The user gives names, files or options: <code>./hello Ahmed</code>, <code>./cat f.txt</code>.', 'يعطي المستخدم أسماء أو ملفات أو خيارات: <code>./hello Ahmed</code>، <code>./cat f.txt</code>.']]),
    NOTE('warn', `The first <code>hello.c</code> of the TP uses <code>void main(void)</code>. This is <b>not standard C</b>: gcc accepts it with a warning (<i>return type of 'main' is not 'int'</i>) and the exit status becomes unpredictable. Always write <code>int main(...)</code> and <code>return 0;</code>.`,
      `أول ملف <code>hello.c</code> في الـ TP يستعمل <code>void main(void)</code>. هذا <b>ليس من معيار C</b>: يقبله gcc مع تحذير (<i>return type of 'main' is not 'int'</i>) وتصبح حالة الخروج غير متوقعة. اكتب دائمًا <code>int main(...)</code> و<code>return 0;</code>.`),

    H('C. argc and argv', 'ج. argc و argv'),
    UL(['<b>argc</b> (<i>argument count</i>): the number of words on the command line, <b>including the program name</b>. So <code>argc</code> is always at least 1.',
        '<b>argc</b> (<i>عدد المعاملات</i>): عدد الكلمات في سطر الأوامر <b>بما فيها اسم البرنامج</b>. لذلك <code>argc</code> يساوي 1 على الأقل دائمًا.'],
       ['<b>argv</b> (<i>argument vector</i>): an array of strings (<code>char *</code>). <code>argv[0]</code> is the program name as typed, <code>argv[1]</code> the first user argument, … and <code>argv[argc]</code> is <code>NULL</code> (end marker).',
        '<b>argv</b> (<i>شعاع المعاملات</i>): مصفوفة من السلاسل النصية (<code>char *</code>). <code>argv[0]</code> هو اسم البرنامج كما كُتب، و<code>argv[1]</code> أول معامل من المستخدم، … و<code>argv[argc]</code> يساوي <code>NULL</code> (علامة النهاية).']),
    P(`<b>Why is the program name in argv[0]?</b> The shell cuts your line into words at each space and gives <i>all</i> the words to the program. The first word is the command itself, so it lands in <code>argv[0]</code>. That is why the user's arguments start at <code>argv[1]</code>, and why <code>argc</code> counts the program name too.`,
      `<b>لماذا يوجد اسم البرنامج في argv[0]؟</b> يقطّع الـ shell السطر الذي كتبته إلى كلمات عند كل فراغ، ويعطي <i>كل</i> الكلمات للبرنامج. الكلمة الأولى هي الأمر نفسه، لذلك توضع في <code>argv[0]</code>. ولهذا تبدأ معاملات المستخدم من <code>argv[1]</code>، ولهذا أيضًا يحسب <code>argc</code> اسم البرنامج.`),
    CODE(String.raw`$ ./hello Ahmed Sara

argc = 3

 index    argv[index]
 -----    -----------
   0      "./hello"    <- program name
   1      "Ahmed"      <- 1st user argument
   2      "Sara"       <- 2nd user argument
   3      NULL         <- end marker (argv[argc])`, 'text', ['Visual example', 'مثال مرئي']),
    WIDGET('argv'),
    UL(['<b>No arguments</b> (<code>./hello</code>): <code>argc = 1</code> and only <code>argv[0]</code> exists. <code>argv[1]</code> is <code>NULL</code>; printing it with <code>%s</code> is undefined behaviour (crash or “(null)”). Always test <code>argc</code> first.',
        '<b>بدون معاملات</b> (<code>./hello</code>): <code>argc = 1</code> ولا يوجد إلا <code>argv[0]</code>. قيمة <code>argv[1]</code> هي <code>NULL</code>، وطباعتها بـ <code>%s</code> سلوك غير معرّف (توقف البرنامج أو «(null)»). اختبر <code>argc</code> دائمًا أولًا.'],
       ['<b>Quotes</b> group words: <code>./hello "Ahmed Ali"</code> gives ONE argument containing a space (argc = 2).',
        '<b>علامات التنصيص</b> تجمع الكلمات: <code>./hello "Ahmed Ali"</code> يعطي معاملًا <b>واحدًا</b> يحتوي على فراغ (argc = 2).'],
       ['Arguments are always <b>strings</b>: in <code>./prog 42</code>, <code>argv[1]</code> is the text <code>"42"</code>. Use <code>atoi()</code> or <code>strtol()</code> to get a number.',
        'المعاملات دائمًا <b>سلاسل نصية</b>: في <code>./prog 42</code> تكون <code>argv[1]</code> هي النص <code>"42"</code>. استعمل <code>atoi()</code> أو <code>strtol()</code> للحصول على عدد.']),

    H('D. hello.c, line by line', 'د. البرنامج hello.c سطرًا بسطر'),
    H3('Version 1 (TP step 2)', 'النسخة 1 (الخطوة 2 من الـ TP)'),
    CODE(SRC.hello1, 'c', 'hello.c (TP)'),
    TABLE([['Line', 'السطر'], ['Explanation', 'الشرح']],
      ['<code>#include &lt;stdio.h&gt;</code>', ['Includes the declarations of the standard input/output library, needed for <code>printf</code>.', 'يُضمّن تعريفات مكتبة الإدخال/الإخراج القياسية، وهي ضرورية لـ <code>printf</code>.']],
      ['<code>void main(void)</code>', ['Start of the program. <code>void</code> = no arguments and (wrongly) no return value.', 'بداية البرنامج. <code>void</code> = بدون معاملات و(بشكل خاطئ) بدون قيمة مُرجَعة.']],
      ['<code>printf("Bonjour\\n");</code>', ['Prints <i>Bonjour</i>; <code>\\n</code> is the newline character.', 'يطبع <i>Bonjour</i>؛ والرمز <code>\\n</code> هو حرف السطر الجديد.']]),
    P('Corrected version:', 'النسخة المصحّحة:'),
    CODE(SRC.hello1fixed, 'c', 'hello.c'),
    CODE(String.raw`gcc hello.c -o hello
./hello`, 'bash', ['Compile and run', 'الترجمة والتشغيل']),
    OUT('Bonjour'),

    H3('Version 2: with argc / argv (TP step 4)', 'النسخة 2: مع argc / argv (الخطوة 4 من الـ TP)'),
    CODE(SRC.hello2, 'c', 'hello.c (TP)'),
    TABLE([['Line', 'السطر'], ['Explanation', 'الشرح']],
      ['<code>int main(int argc, char *argv[])</code>', ['main now receives the command-line words.', 'أصبحت main تستقبل كلمات سطر الأوامر.']],
      ['<code>if (argc &gt; 1)</code>', ['“Did the user give at least one argument?” (argc counts the program name).', '«هل أعطى المستخدم معاملًا واحدًا على الأقل؟» (argc يحسب اسم البرنامج).']],
      ['<code>printf("Bonjour %s\\n", argv[1]);</code>', ['<code>%s</code> is replaced by the string <code>argv[1]</code> (the first name).', 'يُستبدل <code>%s</code> بالسلسلة <code>argv[1]</code> (الاسم الأول).']],
      ['<code>else printf("Bonjour Inconnu!\\n");</code>', ['No argument: we do not know the name.', 'لا يوجد معامل: لا نعرف الاسم.']],
      ['<code>return 0;</code>', ['Exit status 0 = success.', 'حالة الخروج 0 = نجاح.']]),
    P(`<b>Role of the program (TP question 6):</b> it greets the person whose name is given as the first argument, and prints “Bonjour Inconnu!” when no name is given.`,
      `<b>دور البرنامج (السؤال 6):</b> يحيّي الشخص الذي يُعطى اسمه كمعامل أول، ويطبع «Bonjour Inconnu!» إذا لم يُعطَ أي اسم.`),
    OUT(String.raw`$ ./hello
Bonjour Inconnu!
$ ./hello Ahmed
Bonjour Ahmed
$ ./hello Ahmed Sara
Bonjour Ahmed          <- Sara is ignored: only argv[1] is used`),

    H('E. Bonjour for a list of names (TP step 7)', 'هـ. Bonjour لقائمة من الأسماء (الخطوة 7)'),
    CODE(SRC.hello3, 'c', 'hello.c (v3)'),
    UL(['The loop starts at <code>i = 1</code> to <b>skip the program name</b> (<code>argv[0]</code>).', 'تبدأ الحلقة من <code>i = 1</code> لكي <b>نتجاوز اسم البرنامج</b> (<code>argv[0]</code>).'],
       ['It stops when <code>i &lt; argc</code> becomes false: the last valid index is <code>argc - 1</code>.', 'تتوقف عندما يصبح الشرط <code>i &lt; argc</code> خاطئًا: آخر فهرس صالح هو <code>argc - 1</code>.'],
       ['Declaring <code>int i</code> inside <code>for</code> needs C99 or newer (the default of modern gcc).', 'التصريح بـ <code>int i</code> داخل <code>for</code> يتطلب C99 أو أحدث (وهو الافتراضي في gcc الحديث).']),
    OUT(String.raw`$ ./hello Ahmed Sara Yacine
Bonjour Ahmed
Bonjour Sara
Bonjour Yacine`),

    H('F. tp1exo2.c — name, number and list of arguments (Exercise 2)', 'و. tp1exo2.c — الاسم وعدد المعاملات وقائمتها (التمرين 2)'),
    CODE(SRC.tp1exo2, 'c', 'tp1exo2.c'),
    UL(['<code>argv[0]</code> gives the program name.', '<code>argv[0]</code> يعطي اسم البرنامج.'],
       ['<code>argc - 1</code> is the number of <b>user</b> arguments (we remove the program name).', '<code>argc - 1</code> هو عدد معاملات <b>المستخدم</b> (نطرح اسم البرنامج).'],
       ['The <code>for</code> loop prints each argument with its position.', 'الحلقة <code>for</code> تطبع كل معامل مع رقمه.']),
    CODE(String.raw`gcc -Wall -Wextra tp1exo2.c -o tp1exo2
./tp1exo2 un deux "trois quatre"`, 'bash', ['Compile and run', 'الترجمة والتشغيل']),
    OUT(String.raw`Bonjour Je suis le programme ./tp1exo2 et j'ai 3 argument(s)
Voici mes arguments:
argument 1: un
argument 2: deux
argument 3: trois quatre`),

    H('Common errors', 'أخطاء شائعة'),
    TABLE([['Message / symptom', 'الرسالة / العَرَض'], ['Cause and fix', 'السبب والحل']],
      ['<code>gcc: command not found</code>', ['gcc is not installed: <code>sudo apt install build-essential</code>.', 'gcc غير مثبّت: <code>sudo apt install build-essential</code>.']],
      ['<code>hello: command not found</code>', ['Use <code>./hello</code> (the current folder is not in PATH).', 'استعمل <code>./hello</code> (المجلد الحالي ليس في PATH).']],
      ['<code>No such file or directory</code> (gcc)', ['You are not in the folder that contains hello.c: check with <code>pwd</code> and <code>ls</code>, then <code>cd</code>.', 'لست في المجلد الذي يحتوي hello.c: تحقق بـ <code>pwd</code> و<code>ls</code> ثم استعمل <code>cd</code>.']],
      ['<code>Permission denied</code> when running', ['You tried to run the source (<code>./hello.c</code>) instead of the executable (<code>./hello</code>).', 'حاولت تشغيل الملف المصدري (<code>./hello.c</code>) بدل الملف التنفيذي (<code>./hello</code>).']],
      [['The program still behaves like the old version', 'البرنامج ما زال يتصرف كالنسخة القديمة'], ['You edited hello.c but forgot to recompile with gcc.', 'عدّلت hello.c لكنك نسيت إعادة الترجمة بـ gcc.']],
      ['<code>Segmentation fault</code> / <code>(null)</code>', ['argv[1] was used without checking argc.', 'استُعمل argv[1] دون التحقق من argc.']],
      [['Your tp1.sh runs <code>./tp</code>', 'ملف tp1.sh الخاص بك يشغّل <code>./tp</code>'], ['The executable is named <code>hello</code> (because of <code>-o hello</code>), so run <code>./hello</code>.', 'الملف التنفيذي اسمه <code>hello</code> (بسبب <code>-o hello</code>)، لذا شغّل <code>./hello</code>.']]),

    H('Try it: practice terminal (simulated)', 'جرّب: طرفية تدريب (محاكاة)'),
    P(`This terminal imitates Linux inside your browser. The TP1 source files are already there. Compile them with gcc, then run them with arguments. Click a grey command to run it, or type your own.`,
      `هذه الطرفية تحاكي Linux داخل متصفحك. ملفات TP1 المصدرية موجودة مسبقًا. ترجمها بـ gcc ثم شغّلها مع معاملات. اضغط على أمر رمادي لتشغيله، أو اكتب أمرك الخاص.`),
    WIDGET('progsim', { cwd: '/home/student/TP1', chips: ['ls', 'cat hello3.c', 'gcc hello3.c -o hello', './hello', './hello Ahmed Sara', 'hello Ahmed', 'gcc tp1exo2.c -o tp1exo2', './tp1exo2 un deux "trois quatre"', 'echo $?'] }),

    H('Practice', 'تمارين'),
    REVEAL(['Modify hello.c so that it prints “Bonjour NAME, tu es l\'argument n°i” for each name.', 'عدّل hello.c لكي يطبع «Bonjour NAME, tu es l\'argument n°i» لكل اسم.'],
      ['Use the loop index <code>i</code> inside printf:', 'استعمل فهرس الحلقة <code>i</code> داخل printf:'],
      String.raw`for (int i = 1; i < argc; i++)
    printf("Bonjour %s, tu es l'argument n°%d\n", argv[i], i);`),
    REVEAL(['Write a program that prints its arguments in reverse order.', 'اكتب برنامجًا يطبع معاملاته بالترتيب العكسي.'],
      ['Start from the last index <code>argc - 1</code> and go down to 1:', 'ابدأ من آخر فهرس <code>argc - 1</code> وانزل حتى 1:'],
      String.raw`#include <stdio.h>

int main(int argc, char *argv[])
{
    for (int i = argc - 1; i >= 1; i--)
        printf("%s\n", argv[i]);
    return 0;
}`),
    REVEAL(['What does <code>./tp1exo2</code> print with no argument? What is argc?', 'ماذا يطبع <code>./tp1exo2</code> بدون معاملات؟ وكم قيمة argc؟'],
      ['argc = 1, so it prints only: <code>Bonjour Je suis le programme ./tp1exo2 et j\'ai 0 argument(s)</code> — the “Voici mes arguments” part is skipped because <code>argc &gt; 1</code> is false.', 'argc = 1، لذا يطبع فقط: <code>Bonjour Je suis le programme ./tp1exo2 et j\'ai 0 argument(s)</code> — ولا يطبع «Voici mes arguments» لأن الشرط <code>argc &gt; 1</code> خاطئ.']),
    QUIZ(['Mini-quiz TP1', 'اختبار قصير TP1'],
      Q('mcq', ['For <code>./prog a b c</code>, what is argc?', 'في الأمر <code>./prog a b c</code> كم قيمة argc؟'], ['3', '4', '2', '1'], 1,
        ['argc counts every word, including the program name: ./prog, a, b, c → 4.', 'يحسب argc كل الكلمات بما فيها اسم البرنامج: ./prog و a و b و c ← 4.']),
      Q('mcq', ['What does <code>-o hello</code> mean in <code>gcc hello.c -o hello</code>?', 'ماذا يعني <code>-o hello</code> في <code>gcc hello.c -o hello</code>؟'],
        [['Open hello', 'افتح hello'], ['Name the executable “hello”', 'سمِّ الملف التنفيذي «hello»'], ['Optimise hello', 'حسّن hello'], ['Output to the screen', 'أخرج النتيجة على الشاشة']], 1,
        ['-o = output file name. Without it the executable is called a.out.', '-o = اسم الملف الناتج. بدونه يُسمّى الملف التنفيذي a.out.']),
      TF(['argv[1] always exists, even when the user gives no argument.', 'argv[1] موجود دائمًا حتى لو لم يعطِ المستخدم أي معامل.'], false,
        ['False. With no argument argc = 1 and argv[1] is NULL. Check argc before using argv[1].', 'خطأ. بدون معاملات argc = 1 و argv[1] يساوي NULL. تحقق من argc قبل استعمال argv[1].'])
    )
  ]
});

/* ============================ TP2 PART I ============================ */
LESSONS.push({
  id: 'tp2a', icon: '📂',
  title: ['TP2 Part I — File Manipulation with System Calls', 'TP2 الجزء الأول — التعامل مع الملفات باستدعاءات النظام'],
  short: ['TP2 Part I — System calls', 'TP2 ج1 — استدعاءات النظام'],
  lead: ['Goal: use the system calls access, open, read, write and close to test, read and display files.',
         'الهدف: استعمال استدعاءات النظام access وopen وread وwrite وclose لاختبار الملفات وقراءتها وعرضها.'],
  blocks: [
    H('0. Prepare your folder (Q1)', '0. تحضير المجلد (السؤال 1)'),
    CODE(String.raw`mkdir ~/TP2     # create the TP2 directory in your home directory
cd ~/TP2        # go inside it: all TP2 files (Part I and Part II) go here
pwd             # check: /home/<you>/TP2`, 'bash', ['TP2 Part I, step 1', 'TP2 الجزء الأول، الخطوة 1']),
    H('What is a system call?', 'ما هو استدعاء النظام؟'),
    P(`A <b>system call</b> is a request from your program to the <b>kernel</b>. Only the kernel may touch disks and devices, so when you want to open or read a file, your program calls <code>open()</code> or <code>read()</code>, the processor switches to kernel mode, the kernel does the work, and returns a result (often <code>-1</code> on error).`,
      `<b>استدعاء النظام</b> هو طلب يرسله برنامجك إلى <b>النواة (kernel)</b>. وحدها النواة مسموح لها بلمس الأقراص والأجهزة، لذلك عندما تريد فتح ملف أو قراءته يستدعي برنامجك <code>open()</code> أو <code>read()</code>، فينتقل المعالج إلى وضع النواة، وتقوم النواة بالعمل ثم تُرجع نتيجة (غالبًا <code>-1</code> عند الخطأ).`),
    FLOW(['Your program', 'برنامجك', 'open("f.txt")', 'open("f.txt")'], ['Kernel', 'النواة', 'checks rights, finds file', 'تتحقق من الصلاحيات وتجد الملف'], ['Disk', 'القرص', 'data', 'البيانات'], ['Result', 'النتيجة', 'fd = 3 or -1', 'fd = 3 أو -1']),
    NOTE('tip', `The manual is your friend: <code>man 2 open</code> (section 2 = system calls), <code>man 3 printf</code> (section 3 = C library), <code>man 1 ls</code> (section 1 = commands). Press <kbd>q</kbd> to quit.`,
      `الدليل صديقك: <code>man 2 open</code> (القسم 2 = استدعاءات النظام)، <code>man 3 printf</code> (القسم 3 = مكتبة C)، <code>man 1 ls</code> (القسم 1 = الأوامر). اضغط <kbd>q</kbd> للخروج.`),

    H('A. access() — does the file exist? may I use it?', 'أ. access() — هل الملف موجود؟ هل يمكنني استعماله؟'),
    CODE(String.raw`#include <unistd.h>

int access(const char *pathname, int mode);`, 'c', 'Prototype'),
    TABLE([['Flag', 'الراية'], ['Role (TP Exercise 1, Q2)', 'الدور (التمرين 1، السؤال 2)']],
      ['<code>F_OK</code>', ['Test if the file <b>exists</b>.', 'اختبار هل الملف <b>موجود</b>.']],
      ['<code>R_OK</code>', ['Test if the process may <b>read</b> the file.', 'اختبار هل يحق للعملية <b>قراءة</b> الملف.']],
      ['<code>W_OK</code>', ['Test if the process may <b>write</b> to the file.', 'اختبار هل يحق للعملية <b>الكتابة</b> في الملف.']],
      ['<code>X_OK</code>', ['Test if the process may <b>execute</b> the file (for a directory: enter it).', 'اختبار هل يحق للعملية <b>تنفيذ</b> الملف (وبالنسبة للمجلد: الدخول إليه).']]),
    UL(['Returns <code>0</code> → success: the file exists / all requested rights are granted.', 'تُرجع <code>0</code> ← نجاح: الملف موجود / كل الصلاحيات المطلوبة ممنوحة.'],
       ['Returns <code>-1</code> → the file does not exist, a right is missing, or another error (<code>errno</code> tells which).', 'تُرجع <code>-1</code> ← الملف غير موجود، أو صلاحية ناقصة، أو خطأ آخر (<code>errno</code> يحدد السبب).'],
       ['Flags can be combined with <code>|</code> (bitwise OR): <code>access(path, R_OK | W_OK)</code> succeeds only if reading <b>and</b> writing are both allowed.', 'يمكن جمع الرايات بـ <code>|</code> (أو الثنائية): <code>access(path, R_OK | W_OK)</code> تنجح فقط إذا كانت القراءة <b>و</b>الكتابة مسموحتين معًا.']),
    H3('existFile.c — TP Exercise 1, Q3', 'existFile.c — التمرين 1، السؤال 3'),
    CODE(SRC.existFile, 'c', 'existFile.c'),
    TABLE([['Line', 'السطر'], ['Explanation', 'الشرح']],
      ['<code>#include &lt;unistd.h&gt;</code>', ['Declares access() and the F_OK… constants.', 'يصرّح بالدالة access() وبالثوابت F_OK…']],
      ['<code>if (argc != 2)</code>', ['We need exactly one file name (program name + 1).', 'نحتاج اسم ملف واحد بالضبط (اسم البرنامج + 1).']],
      ['<code>fprintf(stderr, …)</code>', ['Error/usage messages go to stderr (fd 2), not stdout.', 'رسائل الخطأ والاستعمال تُكتب في stderr (fd 2) وليس stdout.']],
      ['<code>access(argv[1], F_OK) == 0</code>', ['Asks the kernel “does this path exist?”.', 'يسأل النواة «هل هذا المسار موجود؟».']],
      ['<code>return EXIT_SUCCESS;</code>', ['EXIT_SUCCESS (0) and EXIT_FAILURE (1) come from stdlib.h.', 'EXIT_SUCCESS (0) و EXIT_FAILURE (1) معرّفان في stdlib.h.']]),
    OUT(String.raw`$ gcc existFile.c -o existFile
$ ./existFile notes.txt
File: notes.txt exists
$ ./existFile nothing.txt
File: nothing.txt does not exist
$ ./existFile
Usage: ./existFile <file>`),
    NOTE('info', `Real programs usually do not call <code>access()</code> before <code>open()</code>: the situation can change between the two calls. They simply call <code>open()</code> and handle the error. For learning, access() is perfect.`,
      `البرامج الحقيقية لا تستدعي غالبًا <code>access()</code> قبل <code>open()</code>: فقد يتغير الوضع بين الاستدعاءين. بل تستدعي <code>open()</code> مباشرة وتعالج الخطأ. أما للتعلم فـ access() ممتازة.`),

    H('B. open() — open or create a file', 'ب. open() — فتح ملف أو إنشاؤه'),
    CODE(String.raw`#include <fcntl.h>      /* open() and the O_ flags   */
#include <sys/stat.h>   /* the S_I... permission bits */

int open(const char *pathname, int flags);
int open(const char *pathname, int flags, mode_t mode);   /* when O_CREAT is used */`, 'c', 'Prototype'),
    UL(['<code>pathname</code>: the path of the file, e.g. <code>"notes.txt"</code> or <code>argv[1]</code>.', '<code>pathname</code>: مسار الملف، مثل <code>"notes.txt"</code> أو <code>argv[1]</code>.'],
       ['<code>flags</code>: <b>how</b> to open it (read, write, create…).', '<code>flags</code>: <b>كيف</b> نفتحه (قراءة، كتابة، إنشاء…).'],
       ['<code>mode</code>: the <b>permissions</b> of the new file, used only if <code>O_CREAT</code> creates it.', '<code>mode</code>: <b>صلاحيات</b> الملف الجديد، تُستعمل فقط إذا أنشأه <code>O_CREAT</code>.'],
       ['Returns a <b>file descriptor</b> (an <code>int</code> ≥ 0), or <code>-1</code> on error.', 'تُرجع <b>واصف ملف</b> (عدد صحيح <code>int</code> ≥ 0)، أو <code>-1</code> عند الخطأ.']),
    TABLE([['Flag', 'الراية'], ['Role (TP Exercise 2, Q1)', 'الدور (التمرين 2، السؤال 1)']],
      ['<code>O_RDONLY</code>', ['Open for reading only.', 'فتح للقراءة فقط.']],
      ['<code>O_WRONLY</code>', ['Open for writing only.', 'فتح للكتابة فقط.']],
      ['<code>O_RDWR</code>', ['Open for reading and writing.', 'فتح للقراءة والكتابة.']],
      ['<code>O_CREAT</code>', ['Create the file if it does not exist (then <code>mode</code> is required).', 'إنشاء الملف إذا لم يكن موجودًا (عندها يجب إعطاء <code>mode</code>).']],
      ['<code>O_EXCL</code>', ['With O_CREAT: <b>fail</b> if the file already exists (exclusive creation).', 'مع O_CREAT: <b>الفشل</b> إذا كان الملف موجودًا مسبقًا (إنشاء حصري).']],
      ['<code>O_APPEND</code>', ['Every write goes to the <b>end</b> of the file (like <code>&gt;&gt;</code>).', 'كل كتابة تتم في <b>نهاية</b> الملف (مثل <code>&gt;&gt;</code>).']],
      ['<code>O_TRUNC</code>', ['If the file exists and is opened for writing, <b>empty it</b> (size → 0).', 'إذا كان الملف موجودًا ومفتوحًا للكتابة، <b>يُفرَغ</b> (الحجم ← 0).']],
      ['<code>O_EXEC</code>', ['See the warning below: not a usable Linux flag; the notes mean <code>O_EXCL</code>.', 'انظر التحذير أدناه: ليست راية صالحة في Linux؛ والمقصود في الملخص هو <code>O_EXCL</code>.']]),
    NOTE('warn', `<b>O_EXEC vs O_EXCL vs X_OK.</b> The TP table lists <code>O_EXEC</code>, but the course notes list <code>O_EXCL</code> (exclusive creation) — that is very likely what was meant. POSIX does define an <code>O_EXEC</code> (“open for execute only”), but Linux/glibc does not provide it, so <code>open(…, O_EXEC)</code> does not compile there. Do not confuse it with <code>X_OK</code>, which belongs to <code>access()</code> and only <i>tests</i> the execute permission.`,
      `<b>O_EXEC و O_EXCL و X_OK.</b> جدول الـ TP يذكر <code>O_EXEC</code>، بينما ملخص الدرس يذكر <code>O_EXCL</code> (الإنشاء الحصري) — وهذا على الأرجح هو المقصود. صحيح أن معيار POSIX يعرّف <code>O_EXEC</code> («فتح للتنفيذ فقط»)، لكن Linux/glibc لا يوفّرها، لذلك <code>open(…, O_EXEC)</code> لا يُترجم هناك. لا تخلط بينها وبين <code>X_OK</code> الخاصة بـ <code>access()</code> والتي <i>تختبر</i> صلاحية التنفيذ فقط.`),
    P(`Choose <b>exactly one</b> of <code>O_RDONLY</code>, <code>O_WRONLY</code>, <code>O_RDWR</code>, then add other flags with <code>|</code>. Combining two access modes (e.g. <code>O_RDONLY | O_WRONLY</code>) does not work.`,
      `اختر <b>واحدة فقط</b> من <code>O_RDONLY</code> و<code>O_WRONLY</code> و<code>O_RDWR</code>، ثم أضف الرايات الأخرى بـ <code>|</code>. جمع نمطَي وصول (مثل <code>O_RDONLY | O_WRONLY</code>) لا يعمل.`),
    TABLE([['Goal', 'الهدف'], ['Flags', 'الرايات'], ['Shell equivalent', 'المكافئ في الـ shell']],
      [['Read a file', 'قراءة ملف'], '<code>O_RDONLY</code>', '<code>cat f</code>'],
      [['Create or overwrite', 'إنشاء أو استبدال'], '<code>O_WRONLY | O_CREAT | O_TRUNC</code>', '<code>cmd &gt; f</code>'],
      [['Add at the end', 'الإضافة في النهاية'], '<code>O_WRONLY | O_CREAT | O_APPEND</code>', '<code>cmd &gt;&gt; f</code>'],
      [['Create only if new', 'الإنشاء فقط إذا كان جديدًا'], '<code>O_WRONLY | O_CREAT | O_EXCL</code>', ['(creat.c in Part II)', '(creat.c في الجزء الثاني)']]),

    H3('The file descriptor (fd)', 'واصف الملف (fd)'),
    P(`A <b>file descriptor</b> is a small integer: the index of the opened file in your process's table of open files. Three are already open when a program starts: <code>0</code> = standard input (keyboard), <code>1</code> = standard output (screen), <code>2</code> = standard error. So the first <code>open()</code> usually returns <code>3</code>. Valid descriptors are ≥ 0, which is why <code>-1</code> can safely mean “error”. The reason is stored in the variable <code>errno</code>, and <code>perror()</code> prints it in words.`,
      `<b>واصف الملف</b> عدد صحيح صغير: هو رقم الملف المفتوح في جدول الملفات المفتوحة الخاص بعمليتك. عند بدء أي برنامج تكون ثلاثة واصفات مفتوحة مسبقًا: <code>0</code> = الإدخال القياسي (لوحة المفاتيح)، <code>1</code> = الإخراج القياسي (الشاشة)، <code>2</code> = مخرج الأخطاء. لذلك يُرجع أول <code>open()</code> عادةً الرقم <code>3</code>. الواصفات الصالحة ≥ 0، ولهذا يمكن استعمال <code>-1</code> للدلالة على «خطأ» بأمان. يُخزَّن سبب الخطأ في المتغير <code>errno</code>، وتطبعه الدالة <code>perror()</code> بالكلمات.`),
    CODE(String.raw` File descriptor table of your process
 +----+-----------------------------------+
 | 0  | stdin   (keyboard)                |
 | 1  | stdout  (screen)                  |
 | 2  | stderr  (screen, error messages)  |
 | 3  | notes.txt   <- returned by open() |
 +----+-----------------------------------+`, 'text', ['File descriptor table', 'جدول واصفات الملفات']),
    TABLE([['', ''], ['open()', 'open()'], ['fopen()', 'fopen()']],
      [['Kind', 'النوع'], ['System call (kernel)', 'استدعاء نظام (النواة)'], ['C library function (stdio)', 'دالة من مكتبة C (stdio)']],
      [['Returns', 'تُرجع'], ['<code>int</code> fd', '<code>int</code> fd'], ['<code>FILE *</code>', '<code>FILE *</code>']],
      [['Error value', 'قيمة الخطأ'], '<code>-1</code>', '<code>NULL</code>'],
      [['Header', 'الملف الرأسي'], '<code>fcntl.h</code>', '<code>stdio.h</code>'],
      [['Read / write with', 'القراءة / الكتابة بـ'], '<code>read()</code>, <code>write()</code>', '<code>fgets()</code>, <code>fread()</code>, <code>fprintf()</code>'],
      [['Buffering', 'التخزين المؤقت'], ['None: each call goes to the kernel', 'لا يوجد: كل استدعاء يذهب إلى النواة'], ['Yes: faster for many small reads', 'نعم: أسرع عند كثرة القراءات الصغيرة']],
      [['Portability', 'قابلية النقل'], ['POSIX systems (Linux, macOS…)', 'أنظمة POSIX (Linux، macOS…)'], ['Every C compiler (also Windows)', 'كل مترجمات C (حتى Windows)']]),

    H3('Permissions given by mode', 'الصلاحيات المعطاة عبر mode'),
    P(`Linux gives each file three groups of rights: <b>user</b> (the owner), <b>group</b> (members of the file's group) and <b>others</b> (everyone else). Each group can have <b>r</b> (read), <b>w</b> (write) and <b>x</b> (execute).`,
      `يعطي Linux لكل ملف ثلاث مجموعات من الصلاحيات: <b>user</b> (المالك)، و<b>group</b> (أعضاء مجموعة الملف)، و<b>others</b> (الباقون). ولكل مجموعة: <b>r</b> (قراءة)، <b>w</b> (كتابة)، <b>x</b> (تنفيذ).`),
    TABLE([['Macro', 'الثابت'], ['Octal', 'ثماني'], ['Meaning', 'المعنى']],
      ['<code>S_IRUSR</code>', '0400', ['user can read', 'المالك يقرأ']], ['<code>S_IWUSR</code>', '0200', ['user can write', 'المالك يكتب']], ['<code>S_IXUSR</code>', '0100', ['user can execute', 'المالك ينفّذ']],
      ['<code>S_IRGRP</code>', '0040', ['group can read', 'المجموعة تقرأ']], ['<code>S_IWGRP</code>', '0020', ['group can write', 'المجموعة تكتب']], ['<code>S_IXGRP</code>', '0010', ['group can execute', 'المجموعة تنفّذ']],
      ['<code>S_IROTH</code>', '0004', ['others can read', 'الآخرون يقرؤون']], ['<code>S_IWOTH</code>', '0002', ['others can write', 'الآخرون يكتبون']], ['<code>S_IXOTH</code>', '0001', ['others can execute', 'الآخرون ينفّذون']]),
    WIDGET('perm'),
    NOTE('info', `The permissions you ask for are filtered by the <b>umask</b>: final = <code>mode &amp; ~umask</code>. This is studied in Part II (creat.c).`,
      `الصلاحيات التي تطلبها تُصفّى بواسطة <b>umask</b>: النهائية = <code>mode &amp; ~umask</code>. ندرس هذا في الجزء الثاني (creat.c).`),

    H('C. read() — read bytes', 'ج. read() — قراءة البايتات'),
    CODE(String.raw`#include <unistd.h>

ssize_t read(int fd, void *buf, size_t count);`, 'c', 'Prototype'),
    UL(['<code>fd</code>: the descriptor returned by open().', '<code>fd</code>: الواصف الذي أرجعه open().'],
       ['<code>buf</code>: the address of memory where the bytes will be stored (e.g. <code>&amp;c</code> for one char, or an array).', '<code>buf</code>: عنوان الذاكرة التي ستُخزَّن فيها البايتات (مثل <code>&amp;c</code> لحرف واحد، أو مصفوفة).'],
       ['<code>count</code>: the maximum number of bytes to read.', '<code>count</code>: أقصى عدد من البايتات المراد قراءتها.']),
    TABLE([['read() returns', 'ما تُرجعه read()'], ['Meaning', 'المعنى']],
      [['<b>&gt; 0</b>', '<b>&gt; 0</b>'], ['The number of bytes actually read. It can be smaller than count (end of file is near, pipe, terminal…).', 'عدد البايتات المقروءة فعلًا. قد يكون أصغر من count (اقتراب نهاية الملف، أنبوب، طرفية…).']],
      [['<b>0</b>', '<b>0</b>'], ['End of file (EOF): nothing more to read.', 'نهاية الملف (EOF): لا يوجد شيء آخر للقراءة.']],
      [['<b>-1</b>', '<b>-1</b>'], ['Error (errno says why), e.g. EISDIR when fd is a directory.', 'خطأ (errno يحدد السبب)، مثل EISDIR إذا كان fd مجلدًا.']]),
    P(`Each successful read moves the file's <b>offset</b> (its reading position) forward, so the next read continues where the previous one stopped.`,
      `كل قراءة ناجحة تُقدّم <b>موضع القراءة (offset)</b> في الملف، لذا تُكمل القراءة التالية من حيث توقفت السابقة.`),
    CODE(SRC.readLoop, 'c', ['The correct read loop', 'حلقة القراءة الصحيحة']),
    NOTE('warn', `The TP code uses <code>while (read(fd, &amp;buf, 1) != 0)</code>. If read returns <code>-1</code>, <code>-1 != 0</code> is true, so the loop <b>never ends</b>. This happens for example with <code>./cat somedirectory</code>: open() succeeds on a directory but read() fails with EISDIR. Use <code>&gt; 0</code> and check <code>-1</code> after the loop.`,
      `شيفرة الـ TP تستعمل <code>while (read(fd, &amp;buf, 1) != 0)</code>. إذا أرجعت read القيمة <code>-1</code> فإن <code>-1 != 0</code> صحيح، فتصبح الحلقة <b>لا نهائية</b>. يحدث هذا مثلًا مع <code>./cat somedirectory</code>: تنجح open() على المجلد لكن read() تفشل بالخطأ EISDIR. استعمل <code>&gt; 0</code> وتحقق من <code>-1</code> بعد الحلقة.`),
    WIDGET('readloop'),

    H('D. write() — write bytes', 'د. write() — كتابة البايتات'),
    CODE(String.raw`#include <unistd.h>

ssize_t write(int fd, const void *buf, size_t count);`, 'c', 'Prototype'),
    P(`write() copies <code>count</code> bytes from <code>buf</code> to the file <code>fd</code> and returns the number of bytes written, or <code>-1</code>. The descriptor <code>1</code> is <b>standard output</b>: it is opened automatically and connected to the terminal, so <code>write(1, &amp;c, 1)</code> prints one character on the screen. If you redirect (<code>./cat f &gt; copy.txt</code>), fd 1 points to the file instead — your program does not change.`,
      `تنسخ write() عدد <code>count</code> من البايتات من <code>buf</code> إلى الملف <code>fd</code>، وتُرجع عدد البايتات المكتوبة أو <code>-1</code>. الواصف <code>1</code> هو <b>الإخراج القياسي</b>: يُفتح تلقائيًا ويكون موصولًا بالطرفية، لذلك <code>write(1, &amp;c, 1)</code> يطبع حرفًا واحدًا على الشاشة. إذا أعدت التوجيه (<code>./cat f &gt; copy.txt</code>) يشير fd 1 إلى الملف بدل الشاشة — دون أي تغيير في برنامجك.`),
    TABLE(['fd', ['Name', 'الاسم'], ['Constant', 'الثابت'], ['Default', 'افتراضيًا']],
      ['0', 'stdin', '<code>STDIN_FILENO</code>', ['keyboard', 'لوحة المفاتيح']],
      ['1', 'stdout', '<code>STDOUT_FILENO</code>', ['screen', 'الشاشة']],
      ['2', 'stderr', '<code>STDERR_FILENO</code>', ['screen (errors)', 'الشاشة (الأخطاء)']]),
    H3('Partial writes', 'الكتابة الجزئية'),
    P(`write() may write <b>fewer</b> bytes than requested (pipes, signals, almost-full disk). A careful program loops until everything is written:`,
      `قد تكتب write() عددًا <b>أقل</b> من البايتات المطلوبة (الأنابيب، الإشارات، قرص شبه ممتلئ). البرنامج الحذر يكرر الكتابة حتى يكتب كل شيء:`),
    CODE(SRC.writeAll, 'c', 'write_all()'),
    NOTE('warn', `<b>printf and write together:</b> printf is buffered, write is not. When the output goes to a file or pipe, text printed with printf can appear <i>after</i> text written later with write. Call <code>fflush(stdout)</code> before write(), or use only one of them.`,
      `<b>printf و write معًا:</b> الدالة printf تستعمل ذاكرة مؤقتة (buffer) بينما write لا تستعملها. عندما يُوجَّه الإخراج إلى ملف أو أنبوب، قد يظهر نص printf <i>بعد</i> نص كُتب لاحقًا بـ write. استدعِ <code>fflush(stdout)</code> قبل write() أو استعمل واحدة منهما فقط.`),

    H('E. close() — release the file', 'هـ. close() — تحرير الملف'),
    CODE(String.raw`#include <unistd.h>

int close(int fd);      /* 0 = OK, -1 = error */`, 'c', 'Prototype'),
    UL(['It frees the descriptor number so it can be reused and releases kernel resources.', 'يحرر رقم الواصف ليُعاد استعماله ويحرر موارد النواة.'],
       ['A process can only have a limited number of open files (often 1024, see <code>ulimit -n</code>). Forgetting close() in a loop over many files ends with <i>Too many open files</i>.', 'للعملية عدد محدود من الملفات المفتوحة (غالبًا 1024، انظر <code>ulimit -n</code>). نسيان close() في حلقة تمر على ملفات كثيرة يؤدي إلى الخطأ <i>Too many open files</i>.'],
       ['The kernel closes everything at exit, but closing yourself is a good habit and lets you detect write-back errors (check close() on files you wrote).', 'تغلق النواة كل شيء عند انتهاء البرنامج، لكن الإغلاق بنفسك عادة جيدة ويسمح باكتشاف أخطاء الكتابة (تحقق من close() للملفات التي كتبت فيها).']),

    H('F. printchar.c, line by line (Exercise 2, Q2–Q4)', 'و. printchar.c سطرًا بسطر (التمرين 2، الأسئلة 2–4)'),
    CODE(SRC.printcharOrig, 'c', 'printchar.c (TP)'),
    TABLE([['Line', 'السطر'], ['Explanation', 'الشرح']],
      ['<code>char buf; int fd;</code>', ['buf stores one byte, fd the descriptor.', 'buf يخزّن بايتًا واحدًا، و fd يخزّن الواصف.']],
      ['<code>if (argc == 1)</code>', ['No file name given → print a usage message.', 'لم يُعطَ اسم ملف ← طباعة رسالة الاستعمال.']],
      ['<code>fd = open(argv[1], O_RDONLY);</code>', ['Open the first argument for reading.', 'فتح المعامل الأول للقراءة.']],
      ['<code>if (fd == -1)</code>', ['open failed (the TP prints “does not exist”, but it could also be a permission problem).', 'فشل open (يطبع الـ TP «غير موجود»، لكن قد تكون أيضًا مشكلة صلاحيات).']],
      ['<code>read(fd, &amp;buf, 1)</code>', ['Read 1 byte into buf.', 'قراءة بايت واحد ووضعه في buf.']],
      ['<code>write(1, &amp;buf, 1)</code>', ['Write that byte to fd 1 = the screen.', 'كتابة ذلك البايت في fd 1 = الشاشة.']],
      ['<code>close(fd);</code>', ['Release the file.', 'تحرير الملف.']]),
    P(`<b>Role:</b> it displays the <b>first character</b> (first byte) of the file given as argument. Example: if <code>notes.txt</code> contains “Bonjour SYS02”, <code>./printchar notes.txt</code> prints <code>B</code>.`,
      `<b>الدور:</b> يعرض <b>أول حرف</b> (أول بايت) من الملف المعطى كمعامل. مثال: إذا كان <code>notes.txt</code> يحتوي «Bonjour SYS02» فإن <code>./printchar notes.txt</code> يطبع <code>B</code>.`),
    CMP(SRC.printcharOrig, SRC.printchar, [
      ['<code>perror(argv[1])</code> prints the real reason (No such file, Permission denied…).', '<code>perror(argv[1])</code> يطبع السبب الحقيقي (ملف غير موجود، صلاحية مرفوضة…).'],
      ['The result of read() is stored in <code>n</code> and <code>-1</code> is handled.', 'تُخزَّن نتيجة read() في <code>n</code> وتُعالج الحالة <code>-1</code>.'],
      ['Error cases return EXIT_FAILURE, so the shell knows something went wrong.', 'حالات الخطأ تُرجع EXIT_FAILURE لكي يعرف الـ shell أن هناك مشكلة.']
    ]),
    NOTE('info', `If the file starts with “é” or an Arabic letter, printchar prints only the first <b>byte</b> of a 2-byte character, and the terminal shows a strange symbol (�).`,
      `إذا بدأ الملف بحرف «é» أو بحرف عربي، يطبع printchar <b>البايت</b> الأول فقط من حرف مكوّن من بايتين، فتعرض الطرفية رمزًا غريبًا (�).`),

    H('G. cat.c — display one or more files (Exercise 2, Q5)', 'ز. cat.c — عرض ملف أو أكثر (التمرين 2، السؤال 5)'),
    OL(['For each argument <code>i</code> from 1 to argc-1:', 'لكل معامل <code>i</code> من 1 إلى argc-1:'],
       ['<code>open()</code> it; on error print a message and <b>continue</b> with the next file.', 'افتحه بـ <code>open()</code>؛ عند الخطأ اطبع رسالة و<b>أكمل</b> مع الملف التالي.'],
       ['Loop: <code>read()</code> one byte, <code>write()</code> it to fd 1, until read returns 0.', 'حلقة: اقرأ بايتًا بـ <code>read()</code> واكتبه بـ <code>write()</code> في fd 1، حتى تُرجع read القيمة 0.'],
       ['<code>close()</code> the file.', 'أغلق الملف بـ <code>close()</code>.']),
    CODE(SRC.catSimple, 'c', 'cat.c'),
    OUT(String.raw`$ gcc cat.c -o cat
$ ./cat notes.txt nothing.txt arabic.txt
Bonjour SYS02
Linux is fun
nothing.txt: No such file or directory
سلام`),
    DET('A faster version with a 4096-byte buffer', 'نسخة أسرع باستعمال ذاكرة مؤقتة من 4096 بايت',
      P(`Reading one byte per call means one system call per byte: a 1 MB file needs about 2 million calls (read + write). With a 4096-byte buffer it needs about 500. Same result, much faster:`,
        `القراءة بايتًا بايتًا تعني استدعاء نظام لكل بايت: ملف بحجم 1 ميغابايت يحتاج حوالي مليوني استدعاء (read + write). مع ذاكرة مؤقتة من 4096 بايت يحتاج حوالي 500 فقط. النتيجة نفسها لكن أسرع بكثير:`),
      CODE(SRC.catFast, 'c', 'cat_fast.c')),

    H('H. taille.c — size of files (Exercise 3)', 'ح. taille.c — حجم الملفات (التمرين 3)'),
    P(`taille accepts any number of file names, opens each one, counts its bytes by reading them one by one, and prints the name with its size. Files that cannot be opened produce an error message, and the program continues with the others.`,
      `يقبل taille أي عدد من أسماء الملفات، فيفتح كل ملف ويعدّ بايتاته بقراءتها واحدًا واحدًا، ثم يطبع الاسم مع الحجم. الملفات التي لا يمكن فتحها تُظهر رسالة خطأ، ويواصل البرنامج مع البقية.`),
    CODE(SRC.taille, 'c', 'taille.c'),
    OUT(String.raw`$ ./taille notes.txt arabic.txt empty.txt nothing.txt
notes.txt : 27 octet(s)
arabic.txt : 9 octet(s)
empty.txt : 0 octet(s)
nothing.txt: No such file or directory`),
    NOTE('warn', `<b>Bytes are not always characters.</b> <code>read(fd, &amp;c, 1)</code> counts <b>bytes</b>. In UTF-8, an English letter is 1 byte, “é” is 2 bytes, an Arabic letter is 2 bytes and an emoji 4 bytes. The newline <code>\\n</code> also counts (1 byte). So “سلام” + newline = 9 bytes but only 4 visible letters. Compare <code>wc -c</code> (bytes) and <code>wc -m</code> (characters).`,
      `<b>البايتات ليست دائمًا حروفًا.</b> <code>read(fd, &amp;c, 1)</code> يعدّ <b>البايتات</b>. في ترميز UTF-8 الحرف الإنجليزي = 1 بايت، و«é» = 2 بايت، والحرف العربي = 2 بايت، والرمز التعبيري = 4 بايتات. ويُحسب أيضًا حرف السطر الجديد <code>\\n</code> (1 بايت). إذن «سلام» + سطر جديد = 9 بايتات لكن 4 حروف مرئية فقط. قارن <code>wc -c</code> (البايتات) و<code>wc -m</code> (الحروف).`),
    WIDGET('bytes'),
    P(`Tip: <code>stat()</code> (Part II) gives the size directly in <code>st_size</code> without reading the file.`,
      `نصيحة: الدالة <code>stat()</code> (الجزء الثاني) تعطي الحجم مباشرة في <code>st_size</code> دون قراءة الملف.`),

    H('Try it: practice terminal (simulated)', 'جرّب: طرفية تدريب (محاكاة)'),
    WIDGET('progsim', { cwd: '/home/student/TP2', chips: ['ls -l', 'cat notes.txt', 'gcc existFile.c -o existFile', './existFile notes.txt', './existFile nothing.txt', 'gcc printchar.c -o printchar', './printchar notes.txt', 'gcc cat.c -o cat', './cat notes.txt arabic.txt nothing.txt', './cat docs', 'gcc taille.c -o taille', './taille notes.txt arabic.txt empty.txt nothing.txt', './cat secret.txt'] }),

    H('Practice', 'تمارين'),
    REVEAL(['Extend existFile.c to also display whether the file is readable, writable and executable.', 'طوّر existFile.c ليعرض أيضًا هل الملف قابل للقراءة والكتابة والتنفيذ.'],
      ['Call access() once per flag:', 'استدعِ access() مرة لكل راية:'], SRC.accessAll),
    REVEAL(['Write <code>mycat2</code> that shows the file name before its content, like “==&gt; notes.txt &lt;==”.', 'اكتب <code>mycat2</code> الذي يعرض اسم الملف قبل محتواه مثل «==&gt; notes.txt &lt;==».'],
      ['Use write() only (no printf) to keep the order correct even when the output is redirected:', 'استعمل write() فقط (بدون printf) للحفاظ على الترتيب حتى عند إعادة توجيه الإخراج:'],
      String.raw`#include <string.h>
/* inside the for loop, after a successful open(): */
write(1, "==> ", 4);
write(1, argv[i], strlen(argv[i]));
write(1, " <==\n", 5);`),
    QUIZ(['Mini-quiz TP2 Part I', 'اختبار قصير TP2 ج1'],
      Q('mcq', ['What does read() return at the end of the file?', 'ماذا تُرجع read() عند نهاية الملف؟'], ['-1', '0', '1', 'EOF (-1)'], 1,
        ['0 means end of file. -1 means error.', '0 تعني نهاية الملف. و -1 تعني خطأ.']),
      Q('mcq', ['Which file descriptor is the standard output?', 'ما هو واصف الملف الخاص بالإخراج القياسي؟'], ['0', '1', '2', '3'], 1,
        ['0 = stdin, 1 = stdout, 2 = stderr; 3 is usually the first file you open.', '0 = stdin، 1 = stdout، 2 = stderr؛ و 3 هو غالبًا أول ملف تفتحه.']),
      TF(['<code>access(f, R_OK | W_OK) == 0</code> means f is readable OR writable.', '<code>access(f, R_OK | W_OK) == 0</code> تعني أن f قابل للقراءة أو للكتابة.'], false,
        ['False: combined flags must ALL be satisfied — readable AND writable.', 'خطأ: يجب أن تتحقق كل الرايات المجمّعة — قابل للقراءة و للكتابة معًا.'])
    )
  ]
});

/* ============================ TP2 PART II ============================ */
LESSONS.push({
  id: 'tp2b', icon: '🗂️',
  title: ['TP2 Part II — Files and Directories', 'TP2 الجزء الثاني — الملفات والمجلدات'],
  short: ['TP2 Part II — Files & dirs', 'TP2 ج2 — الملفات والمجلدات'],
  lead: ['Goal: create files with precise permissions, read file attributes with stat(), copy files, and list directories with opendir/readdir and getopt.',
         'الهدف: إنشاء ملفات بصلاحيات محددة، قراءة خصائص الملفات بـ stat()، نسخ الملفات، وعرض محتوى المجلدات بـ opendir/readdir و getopt.'],
  blocks: [
    H('A. creat.c — create a new file (Exercise 1)', 'أ. creat.c — إنشاء ملف جديد (التمرين 1)'),
    CODE(SRC.creatOrig, 'c', 'creat.c (TP)'),
    TABLE([['Line', 'السطر'], ['Explanation (Q2)', 'الشرح (السؤال 2)']],
      ['<code>if (argc != 2)</code>', ['Exactly one argument (the file name) is required; otherwise print usage and stop.', 'يجب إعطاء معامل واحد بالضبط (اسم الملف)؛ وإلا يُطبع شرح الاستعمال ويتوقف البرنامج.']],
      ['<code>mode_t mode = …</code>', ['<code>mode_t</code> is the type for permission bits. The value is <b>rwx rw- rw-</b> = 0766.', '<code>mode_t</code> هو النوع الخاص ببتات الصلاحيات. القيمة هي <b>rwx rw- rw-</b> = 0766.']],
      ['<code>O_WRONLY | O_EXCL | O_CREAT</code>', ['Open for writing, create it, and fail if it already exists.', 'فتح للكتابة، إنشاء الملف، والفشل إذا كان موجودًا مسبقًا.']],
      ['<code>perror("open"); exit(-1);</code>', ['Print the reason and stop. Note: <code>exit(-1)</code> becomes status 255.', 'طباعة السبب والتوقف. ملاحظة: <code>exit(-1)</code> تصبح حالة الخروج 255.']]),
    P(`<b>Role of the program:</b> it creates a new, empty file whose name is given as argument, with the requested permissions — and refuses to overwrite an existing file. It is a simple version of the <code>touch</code> command that never touches existing files.`,
      `<b>دور البرنامج:</b> ينشئ ملفًا جديدًا فارغًا اسمه معطى كمعامل، بالصلاحيات المطلوبة — ويرفض الكتابة فوق ملف موجود. إنه نسخة بسيطة من الأمر <code>touch</code> لا تلمس الملفات الموجودة أبدًا.`),
    OUT(String.raw`$ gcc creat.c -o creat
$ ./creat fich1.txt          <- 1st time: OK, nothing printed
$ ./creat fich1.txt          <- 2nd time
open: File exists
$ echo $?
255`),
    P(`<b>Q4 — what do you notice?</b> The second run fails with <i>open: File exists</i>. <code>O_CREAT | O_EXCL</code> means “create the file, but <b>only</b> if it does not exist yet”; the kernel returns -1 with errno = <code>EEXIST</code>. This guarantees we never destroy an existing file.`,
      `<b>السؤال 4 — ماذا تلاحظ؟</b> التنفيذ الثاني يفشل برسالة <i>open: File exists</i>. الجمع <code>O_CREAT | O_EXCL</code> يعني «أنشئ الملف لكن <b>فقط</b> إذا لم يكن موجودًا»؛ فتُرجع النواة -1 مع errno = <code>EEXIST</code>. هذا يضمن أننا لا نتلف أي ملف موجود.`),
    NOTE('info', `<code>O_EXCL</code> is meant to be used <b>together with</b> <code>O_CREAT</code>. Without O_CREAT its behaviour is undefined in general (Linux gives it a special meaning only for block devices).`,
      `الراية <code>O_EXCL</code> تُستعمل <b>مع</b> <code>O_CREAT</code>. بدون O_CREAT يكون سلوكها غير معرّف عمومًا (يعطيها Linux معنى خاصًا فقط مع الأجهزة الكتلية).`),

    H3('umask — the permission filter (Q5–Q7)', 'umask — مُرشِّح الصلاحيات (الأسئلة 5–7)'),
    P(`The <b>umask</b> is a mask of permissions that are <b>removed</b> from every new file a process creates. The command <code>umask</code> displays it. Common values: <code>0022</code> (removes w for group and others) or <code>0002</code> on Ubuntu for normal users (removes w for others only). The real permissions are:`,
      `الـ <b>umask</b> قناع للصلاحيات التي <b>تُحذف</b> من كل ملف جديد تنشئه العملية. الأمر <code>umask</code> يعرض قيمته. القيم الشائعة: <code>0022</code> (يحذف w من المجموعة والآخرين) أو <code>0002</code> في Ubuntu للمستخدمين العاديين (يحذف w من الآخرين فقط). الصلاحيات الحقيقية هي:`),
    CODE(String.raw`final permissions = mode & ~umask

mode in creat.c  = rwx rw- rw-  = 0766
umask            = --- -w- -w-  = 0022
~umask           = rwx r-x r-x  = 0755
mode & ~umask    = rwx r-- r--  = 0744

$ ls -l fich1.txt
-rwxr--r-- 1 student student 0 Dec 10 10:00 fich1.txt

with umask 0002:  0766 & ~0002 = 0764  ->  -rwxrw-r--`, 'text', ['Calculation', 'الحساب']),
    P(`<b>Q7 — relation between the two:</b> the file's permissions are the bits of <code>mode</code> that are <b>not</b> in the umask. The umask can only <b>remove</b> rights, never add them. To force exact permissions, call <code>chmod()</code> / <code>fchmod()</code> after creating the file.`,
      `<b>السؤال 7 — العلاقة بينهما:</b> صلاحيات الملف هي بتات <code>mode</code> التي <b>ليست</b> في الـ umask. يستطيع الـ umask <b>حذف</b> الصلاحيات فقط ولا يضيفها أبدًا. لفرض صلاحيات دقيقة استدعِ <code>chmod()</code> / <code>fchmod()</code> بعد إنشاء الملف.`),
    CODE(String.raw`umask                  # Q5: shows e.g. 0022 (or 0002)
ls -l fich1.txt        # Q6: shows the real permissions
umask 077              # change it for THIS terminal only
rm fich1.txt
./creat fich1.txt
ls -l fich1.txt        # now -rwx------ : group/others removed`, 'bash', ['Inspect permissions', 'فحص الصلاحيات']),
    WIDGET('perm', { umask: true, mode: '766' }),
    CMP(SRC.creatOrig, SRC.creat, [
      ['<code>close(fd)</code> added: always close what you open.', 'أُضيف <code>close(fd)</code>: أغلق دائمًا ما تفتحه.'],
      ['<code>exit(EXIT_FAILURE)</code> instead of <code>exit(-1)</code> (which becomes 255).', '<code>exit(EXIT_FAILURE)</code> بدل <code>exit(-1)</code> (التي تصبح 255).'],
      ['<code>#include &lt;unistd.h&gt;</code> for close().', '<code>#include &lt;unistd.h&gt;</code> من أجل close().']
    ]),

    H('B. stat() — read the attributes of a file (Exercise 2)', 'ب. stat() — قراءة خصائص ملف (التمرين 2)'),
    CODE(String.raw`#include <sys/stat.h>

int stat(const char *pathname, struct stat *statbuf);   /* 0 = OK, -1 = error */

struct stat StatusBuffer;
stat(argv[1], &StatusBuffer);    /* fills StatusBuffer with the file's information */`, 'c', 'Prototype'),
    P(`<b>Role (Q1):</b> <code>stat()</code> fills a <code>struct stat</code> with the file's metadata, read from its <b>inode</b>. You do not need read permission on the file itself (only permission to go through the directories of the path). We pass <code>&amp;StatusBuffer</code> (its address) so that stat can write into our variable.`,
      `<b>الدور (السؤال 1):</b> تملأ <code>stat()</code> بنية <code>struct stat</code> بالبيانات الوصفية للملف المقروءة من <b>الـ inode</b>. لا تحتاج صلاحية قراءة الملف نفسه (فقط صلاحية عبور مجلدات المسار). نمرّر <code>&amp;StatusBuffer</code> (عنوانه) لكي تستطيع stat الكتابة في متغيرنا.`),
    NOTE('info', `<b>Inode:</b> every file has an inode, a record that stores its type, permissions, owner, group, size, dates, number of links and where its data blocks are. The <b>name</b> is not in the inode: it is stored in the directory, which links names to inode numbers (<code>ls -i</code> shows them).`,
      `<b>الـ Inode:</b> لكل ملف inode، وهو سجل يخزّن نوعه وصلاحياته ومالكه ومجموعته وحجمه وتواريخه وعدد روابطه ومكان كتل بياناته. أما <b>الاسم</b> فليس في الـ inode: بل يُخزَّن في المجلد الذي يربط الأسماء بأرقام الـ inode (يعرضها <code>ls -i</code>).`),
    TABLE([['Field', 'الحقل'], ['Type', 'النوع'], ['Meaning', 'المعنى']],
      ['<code>st_size</code>', '<code>off_t</code>', ['Size in bytes.', 'الحجم بالبايت.']],
      ['<code>st_mode</code>', '<code>mode_t</code>', ['File type + permission bits.', 'نوع الملف + بتات الصلاحيات.']],
      ['<code>st_uid</code>', '<code>uid_t</code>', ['Owner user ID (number). <code>getpwuid()</code> gives the name.', 'رقم المستخدم المالك. <code>getpwuid()</code> تعطي الاسم.']],
      ['<code>st_gid</code>', '<code>gid_t</code>', ['Group ID. <code>getgrgid()</code> gives the name.', 'رقم المجموعة. <code>getgrgid()</code> تعطي الاسم.']],
      ['<code>st_nlink</code>', '<code>nlink_t</code>', ['Number of hard links (names pointing to this inode).', 'عدد الروابط الصلبة (الأسماء التي تشير إلى هذا الـ inode).']],
      ['<code>st_atime</code>', '<code>time_t</code>', ['Last <b>access</b> (read).', 'آخر <b>وصول</b> (قراءة).']],
      ['<code>st_mtime</code>', '<code>time_t</code>', ['Last <b>modification</b> of the content (shown by ls -l).', 'آخر <b>تعديل</b> للمحتوى (يعرضه ls -l).']],
      ['<code>st_ctime</code>', '<code>time_t</code>', ['Last <b>status change</b> of the inode (permissions, owner, links…).', 'آخر <b>تغيير لحالة</b> الـ inode (صلاحيات، مالك، روابط…).']]),
    UL(['<code>S_ISREG(st_mode)</code> is true for a <b>regular file</b>.', '<code>S_ISREG(st_mode)</code> صحيح إذا كان <b>ملفًا عاديًا</b>.'],
       ['<code>S_ISDIR(st_mode)</code> is true for a <b>directory</b>.', '<code>S_ISDIR(st_mode)</code> صحيح إذا كان <b>مجلدًا</b>.'],
       ['<code>st_mode &amp; 0777</code> keeps only the 9 permission bits (it removes the type bits). <code>%o</code> prints them in octal, e.g. <code>644</code>.', '<code>st_mode &amp; 0777</code> يُبقي فقط بتات الصلاحيات التسعة (يحذف بتات النوع). و<code>%o</code> يطبعها بالنظام الثماني، مثل <code>644</code>.'],
       ['<code>st_mode &amp; S_IRUSR ? \'r\' : \'-\'</code> tests one bit: if set print r, otherwise print -.', '<code>st_mode &amp; S_IRUSR ? \'r\' : \'-\'</code> يختبر بتًا واحدًا: إذا كان مفعّلًا يطبع r وإلا يطبع -.']),

    H3('Octal and symbolic permissions', 'الصلاحيات بالنظام الثماني والرمزي'),
    CODE(String.raw` - rw- r-- r--                 d rwx r-x r-x
 |  |   |   |                 |  |   |   |
 |  |   |   +- others: r--=4  |  |   |   +- others: r-x = 4+0+1 = 5
 |  |   +----- group : r--=4  |  |   +----- group : r-x = 5
 |  +--------- user  : rw-=6  |  +--------- user  : rwx = 4+2+1 = 7
 +------------ type: - file   +------------ type: d directory
             => 644                         => 755`, 'text', ['Reading ls -l permissions', 'قراءة صلاحيات ls -l']),
    TABLE([['Letter', 'الحرف'], ['Value', 'القيمة'], ['On a file', 'على ملف'], ['On a directory', 'على مجلد']],
      ['<code>r</code>', '4', ['read the content', 'قراءة المحتوى'], ['list the names (ls)', 'عرض الأسماء (ls)']],
      ['<code>w</code>', '2', ['modify the content', 'تعديل المحتوى'], ['create / delete / rename entries', 'إنشاء / حذف / إعادة تسمية العناصر']],
      ['<code>x</code>', '1', ['execute it as a program', 'تنفيذه كبرنامج'], ['enter it (cd) and access its files', 'الدخول إليه (cd) والوصول إلى ملفاته']],
      ['<code>-</code>', '0', ['right not granted', 'الصلاحية غير ممنوحة'], ['right not granted', 'الصلاحية غير ممنوحة']]),

    H('C. attributsInode.c, line by line', 'ج. attributsInode.c سطرًا بسطر'),
    CODE(SRC.attributsOrig, 'c', 'attributsInode.c (TP)'),
    TABLE([['Line', 'السطر'], ['Explanation (Q3)', 'الشرح (السؤال 3)']],
      ['<code>struct stat StatusBuffer;</code>', ['A variable that will receive the attributes.', 'متغير سيستقبل الخصائص.']],
      ['<code>stat(argv[1], &amp;StatusBuffer) == -1</code>', ['Fill it; on error print the reason with perror and exit.', 'ملؤه؛ وعند الخطأ طباعة السبب بـ perror والخروج.']],
      ['<code>%o … st_mode &amp; 0777</code>', ['Permissions in octal (e.g. 644).', 'الصلاحيات بالنظام الثماني (مثل 644).']],
      ['<code>S_ISREG / S_ISDIR</code>', ['Prints whether it is a regular file or a directory.', 'يطبع هل هو ملف عادي أم مجلد.']],
      ['<code>? \'r\' : \'-\'</code> ×3', ['The owner\'s rights in symbolic form (rwx).', 'صلاحيات المالك بالشكل الرمزي (rwx).']],
      ['<code>getpwuid(st_uid)-&gt;pw_name</code>', ['Converts the owner number into a name (from /etc/passwd).', 'يحوّل رقم المالك إلى اسم (من /etc/passwd).']],
      ['<code>st_size</code>', ['Size in bytes.', 'الحجم بالبايت.']]),
    P(`<b>Role:</b> it displays the main attributes stored in the inode of the file given as argument: name, octal permissions, type, owner rights, owner name and size.`,
      `<b>الدور:</b> يعرض أهم الخصائص المخزّنة في الـ inode للملف المعطى كمعامل: الاسم، الصلاحيات الثمانية، النوع، صلاحيات المالك، اسم المالك والحجم.`),
    OUT(String.raw`$ gcc attributsInode.c -o attributsInode
$ ./attributsInode notes.txt
Nom de fichier : notes.txt
Droits d'acces (mode octal) : 644
notes.txt est un fichier regulier
Les droits d'acces de USER en mode symbolique sont : rw-
Owner: student
Taille: 27`),
    CMP(SRC.attributsOrig, SRC.attributs, [
      ['Check <code>argc</code> before using <code>argv[1]</code> (without argument, stat(NULL…) fails or crashes).', 'التحقق من <code>argc</code> قبل استعمال <code>argv[1]</code> (بدون معامل يفشل stat(NULL…) أو يتوقف البرنامج).'],
      ['<code>getpwuid()</code> can return NULL (unknown user, e.g. files from another computer on a USB key): test it before using <code>-&gt;pw_name</code>.', 'قد تُرجع <code>getpwuid()</code> القيمة NULL (مستخدم غير معروف، مثل ملفات من حاسوب آخر على مفتاح USB): اختبرها قبل استعمال <code>-&gt;pw_name</code>.'],
      ['<code>st_size</code> is an <code>off_t</code>: cast to <code>long long</code> and print with <code>%lld</code> (portable).', '<code>st_size</code> من النوع <code>off_t</code>: نحوّله إلى <code>long long</code> ونطبعه بـ <code>%lld</code> (قابل للنقل).'],
      ['In your own copy, the third printf printed <code>\'w\'</code> for <code>S_IXUSR</code>: it must be <code>\'x\'</code>.', 'في نسختك الخاصة، كان الـ printf الثالث يطبع <code>\'w\'</code> مع <code>S_IXUSR</code>: يجب أن يكون <code>\'x\'</code>.']
    ]),

    H('D. Simulating ls -l with stat() (Q5)', 'د. محاكاة ls -l باستعمال stat() (السؤال 5)'),
    CODE(String.raw`-rw-r--r-- 1 student student 27 Dec 10 14:32 notes.txt
|          | |       |       |  |            +- name               argv[1]
|          | |       |       |  +------------ modification date    st_mtime
|          | |       |       +--------------- size in bytes        st_size
|          | |       +----------------------- group                st_gid  -> getgrgid()
|          | +------------------------------- owner                st_uid  -> getpwuid()
|          +--------------------------------- hard links           st_nlink
+-------------------------------------------- type + permissions   st_mode`, 'text', ['Each column of ls -l and where it comes from', 'كل عمود في ls -l ومصدره']),
    CODE(SRC.lsl, 'c', 'ls.c'),
    UL(['<code>localtime()</code> converts the number of seconds <code>st_mtime</code> into day/month/hour; <code>strftime()</code> formats it (<code>%b</code> = short month name).', '<code>localtime()</code> يحوّل عدد الثواني <code>st_mtime</code> إلى يوم/شهر/ساعة؛ و<code>strftime()</code> ينسّقه (<code>%b</code> = اسم الشهر المختصر).'],
       ['The real <code>ls -l</code> uses <code>lstat()</code>, which describes a symbolic link itself instead of the file it points to.', 'الأمر <code>ls -l</code> الحقيقي يستعمل <code>lstat()</code> التي تصف الرابط الرمزي نفسه بدل الملف الذي يشير إليه.']),
    OUT(String.raw`$ gcc -Wall ls.c -o myls
$ ./myls notes.txt
-rw-r--r-- 1 student student 27 Dec 10 14:32 notes.txt
$ ./myls docs
drwxr-xr-x 2 student student 4096 Dec 10 14:30 docs`),

    H('E. cp.c — copy a file (Exercise 3)', 'هـ. cp.c — نسخ ملف (التمرين 3)'),
    P(`The real command is <code>cp SOURCE DESTINATION</code>: the <b>source</b> is the existing file we read, the <b>destination</b> is the new copy we write. Our program must follow the same order: <code>./cp source destination</code>, so <code>argv[1]</code> = source and <code>argv[2]</code> = destination.`,
      `الأمر الحقيقي هو <code>cp SOURCE DESTINATION</code>: <b>المصدر</b> هو الملف الموجود الذي نقرؤه، و<b>الوجهة</b> هي النسخة الجديدة التي نكتبها. يجب أن يتبع برنامجنا الترتيب نفسه: <code>./cp source destination</code>، أي <code>argv[1]</code> = المصدر و<code>argv[2]</code> = الوجهة.`),
    FLOW(['source', 'المصدر', 'open O_RDONLY', 'open O_RDONLY'], ['read()', 'read()', 'into buf', 'إلى buf'], ['write()', 'write()', 'from buf', 'من buf'], ['destination', 'الوجهة', 'O_WRONLY|O_CREAT|O_TRUNC', 'O_WRONLY|O_CREAT|O_TRUNC']),
    CMP(SRC.cpOrig, SRC.cp, [
      ['Order changed to the conventional <code>cp source destination</code> (your version used <code>cp [dest] [src]</code>, which is easy to misuse).', 'تغيير الترتيب إلى المعتاد <code>cp source destination</code> (نسختك كانت تستعمل <code>cp [dest] [src]</code> مما يسهل الخطأ).'],
      ['The result of the destination <code>open()</code> is checked (it can fail: no permission, folder does not exist…).', 'التحقق من نتيجة <code>open()</code> للوجهة (قد يفشل: لا صلاحية، المجلد غير موجود…).'],
      ['Loop condition <code>&gt; 0</code> + check of <code>-1</code>, and a 4096-byte buffer instead of 1 byte.', 'شرط الحلقة <code>&gt; 0</code> مع التحقق من <code>-1</code>، وذاكرة مؤقتة من 4096 بايت بدل بايت واحد.'],
      ['<code>write_all()</code> handles partial writes; errors go to stderr with <code>perror</code> and return EXIT_FAILURE.', '<code>write_all()</code> تعالج الكتابة الجزئية؛ الأخطاء تُكتب في stderr بـ <code>perror</code> مع إرجاع EXIT_FAILURE.'],
      ['The leftover comment “le programme compte aussi les sauts de ligne” (copied from taille.c) was removed.', 'حُذف التعليق المتبقي «le programme compte aussi les sauts de ligne» (المنسوخ من taille.c).']
    ], [['Your version', 'نسختك'], ['Corrected', 'المصحَّحة']]),
    OUT(String.raw`$ gcc cp.c -o mycp
$ ./mycp notes.txt copie.txt
$ ./cat copie.txt
Bonjour SYS02
Linux is fun
$ ./mycp nothing.txt x.txt
nothing.txt: No such file or directory`),
    UL(['<b>If the destination already exists:</b> <code>O_TRUNC</code> empties it first, then the new content is written — the old content is lost. Its permissions do not change (mode is used only at creation).', '<b>إذا كانت الوجهة موجودة مسبقًا:</b> يُفرغها <code>O_TRUNC</code> أولًا ثم يُكتب المحتوى الجديد — ويضيع المحتوى القديم. لا تتغير صلاحياتها (mode يُستعمل عند الإنشاء فقط).'],
       ['To <b>refuse</b> to overwrite, use <code>O_WRONLY | O_CREAT | O_EXCL</code>: open fails with “File exists”.', 'لكي <b>ترفض</b> الكتابة فوقها، استعمل <code>O_WRONLY | O_CREAT | O_EXCL</code>: فيفشل open برسالة «File exists».'],
       ['<b>Danger:</b> <code>./mycp a.txt a.txt</code> truncates the source before reading it → the file becomes empty. The real cp detects this (it compares <code>st_dev</code> and <code>st_ino</code> with stat).', '<b>خطر:</b> <code>./mycp a.txt a.txt</code> يُفرغ المصدر قبل قراءته ← يصبح الملف فارغًا. الأمر cp الحقيقي يكتشف ذلك (يقارن <code>st_dev</code> و<code>st_ino</code> بواسطة stat).']),

    H('F. Directories: opendir, readdir, closedir (Exercise 4)', 'و. المجلدات: opendir وreaddir وclosedir (التمرين 4)'),
    P(`A <b>directory</b> is a special file that contains a list of entries: each entry links a <b>name</b> to an <b>inode number</b>. Every directory also contains <code>.</code> (itself) and <code>..</code> (its parent). We do not read it with read(): the C library gives us functions that walk through the entries.`,
      `<b>المجلد</b> ملف خاص يحتوي قائمة من العناصر: كل عنصر يربط <b>اسمًا</b> بـ <b>رقم inode</b>. يحتوي كل مجلد أيضًا على <code>.</code> (المجلد نفسه) و<code>..</code> (المجلد الأب). لا نقرؤه بـ read(): بل تعطينا مكتبة C دوال تمرّ على عناصره.`),
    TABLE([['Function', 'الدالة'], ['Role', 'الدور'], ['Returns', 'تُرجع']],
      ['<code>DIR *opendir(const char *name)</code>', ['Opens a directory stream.', 'تفتح مجرى (stream) للمجلد.'], ['<code>DIR *</code>, or NULL on error', '<code>DIR *</code> أو NULL عند الخطأ']],
      ['<code>struct dirent *readdir(DIR *d)</code>', ['Gives the next entry at each call.', 'تعطي العنصر التالي عند كل استدعاء.'], ['a pointer, or NULL at the end (or on error)', 'مؤشرًا، أو NULL في النهاية (أو عند الخطأ)']],
      ['<code>int closedir(DIR *d)</code>', ['Closes the stream.', 'تغلق المجرى.'], ['0, or -1', '0 أو -1']]),
    UL(['<code>DIR *</code> is an opaque handle (like <code>FILE *</code>) — you never look inside it.', '<code>DIR *</code> مقبض مُعتِم (مثل <code>FILE *</code>) — لا ننظر داخله أبدًا.'],
       ['<code>struct dirent</code> describes one entry: <code>d_name</code> (the name), <code>d_ino</code> (inode number), <code>d_type</code> (DT_REG file, DT_DIR directory, DT_LNK link, DT_UNKNOWN…).', '<code>struct dirent</code> يصف عنصرًا واحدًا: <code>d_name</code> (الاسم)، <code>d_ino</code> (رقم الـ inode)، <code>d_type</code> (DT_REG ملف، DT_DIR مجلد، DT_LNK رابط، DT_UNKNOWN…).'],
       ['The order of entries is <b>not</b> alphabetical: it is the order stored on disk.', 'ترتيب العناصر <b>ليس</b> أبجديًا: إنه الترتيب المخزّن على القرص.']),
    CODE(SRC.listdir1, 'c', 'listdir.c (Q1)'),
    OUT(String.raw`$ ./listdir
.
..
notes.txt
docs
cat.c
...
$ ./listdir /nothing
/nothing: No such file or directory`),

    H('G. Options with getopt() (Exercise 4, Q2)', 'ز. الخيارات باستعمال getopt() (التمرين 4، السؤال 2)'),
    P(`<b>Options</b> are arguments that start with <code>-</code> and change the behaviour of a command: <code>ls -l -a</code> (or <code>ls -la</code>). <code>getopt()</code> reads them for you, one per call.`,
      `<b>الخيارات</b> معاملات تبدأ بـ <code>-</code> وتغيّر سلوك الأمر: <code>ls -l -a</code> (أو <code>ls -la</code>). تقرؤها <code>getopt()</code> نيابةً عنك، خيارًا واحدًا في كل استدعاء.`),
    NOTE('tip', `As the TP asks, read the manual page: <code>man 3 getopt</code> (section 3 = C library; <code>man getopt</code> alone may open the <b>shell command</b> getopt(1) instead). It ends with a complete example program.`,
      `كما يطلب الـ TP، اقرأ صفحة الدليل: <code>man 3 getopt</code> (القسم 3 = مكتبة C؛ أما <code>man getopt</code> وحدها فقد تفتح <b>أمر الطرفية</b> getopt(1) بدلًا منها). وتنتهي الصفحة بمثال برنامج كامل.`),
    UL(['<code>getopt(argc, argv, "rf")</code>: the string lists the accepted letters. A letter followed by <code>:</code> expects a value (e.g. <code>"o:"</code> for <code>-o file</code>; the value is in <code>optarg</code>).', '<code>getopt(argc, argv, "rf")</code>: السلسلة تحدد الحروف المقبولة. الحرف المتبوع بـ <code>:</code> ينتظر قيمة (مثل <code>"o:"</code> لـ <code>-o file</code>؛ والقيمة تكون في <code>optarg</code>).'],
       ['<code>opt</code>: the returned letter (<code>\'r\'</code>, <code>\'f\'</code>), <code>\'?\'</code> for an unknown option, and <code>-1</code> when there are no more options.', '<code>opt</code>: الحرف المُرجَع (<code>\'r\'</code>، <code>\'f\'</code>)، و<code>\'?\'</code> لخيار غير معروف، و<code>-1</code> عندما لا تبقى خيارات.'],
       ['<code>optind</code>: index of the next element of argv to process. After the loop, <code>argv[optind]</code> is the first non-option argument (our directory).', '<code>optind</code>: فهرس العنصر التالي في argv. بعد الحلقة يكون <code>argv[optind]</code> أول معامل ليس خيارًا (أي المجلد).'],
       ['<code>switch (opt)</code> jumps to the matching <code>case</code>; <code>break</code> leaves the switch (without it, execution “falls through” to the next case); <code>default</code> handles everything else.', '<code>switch (opt)</code> يقفز إلى الحالة <code>case</code> المطابقة؛ و<code>break</code> يخرج من switch (بدونه يواصل التنفيذ إلى الحالة التالية)؛ و<code>default</code> يعالج كل ما تبقى.']),
    CODE(String.raw`$ ./listdir -r /home

argv: [0] "./listdir"   [1] "-r"   [2] "/home"        argc = 3

call 1: getopt -> 'r'   => r = 1         optind becomes 2
call 2: getopt -> -1    (no more options)
after the loop: optind = 2  =>  argv[2] = "/home" is the directory`, 'text', ['Step by step', 'خطوة بخطوة']),
    CODE(SRC.listdir2, 'c', 'listdir.c (Q2, with options)'),
    TABLE([['Command', 'الأمر'], ['Result', 'النتيجة']],
      ['<code>./listdir</code>', ['Everything in the current directory.', 'كل محتوى المجلد الحالي.']],
      ['<code>./listdir .</code>', ['Same thing (. = current directory).', 'الشيء نفسه (. = المجلد الحالي).']],
      ['<code>./listdir -r .</code>', ['Only the directories (including . and ..).', 'المجلدات فقط (بما فيها . و ..).']],
      ['<code>./listdir -f .</code>', ['Only the regular files.', 'الملفات العادية فقط.']],
      ['<code>./listdir -r /home</code>', ['The directories inside /home (one per user).', 'المجلدات داخل /home (واحد لكل مستخدم).']],
      ['<code>./listdir -rf .</code>', ['Directories and regular files (both filters).', 'المجلدات والملفات العادية (المرشّحان معًا).']],
      ['<code>./listdir -x</code>', ['Unknown option → error message + usage.', 'خيار غير معروف ← رسالة خطأ + شرح الاستعمال.']]),
    NOTE('warn', `<b>d_type is not reliable everywhere:</b> some filesystems (older XFS, some network filesystems…) always return <code>DT_UNKNOWN</code>. A robust program then calls <code>lstat()</code> on the full path, as <code>entry_type()</code> does above.`,
      `<b>الحقل d_type ليس موثوقًا في كل مكان:</b> بعض أنظمة الملفات (XFS القديم، بعض أنظمة الملفات الشبكية…) تُرجع دائمًا <code>DT_UNKNOWN</code>. عندها يستدعي البرنامج المتين <code>lstat()</code> على المسار الكامل، كما تفعل الدالة <code>entry_type()</code> أعلاه.`),
    CMP(SRC.listdirOrig, SRC.listdir2, [
      ['<code>argc++; argv[optind] = ".";</code> wrote into the argv array (in the NULL slot). It works by luck; a separate variable <code>path</code> is clean.', '<code>argc++; argv[optind] = ".";</code> كان يكتب داخل المصفوفة argv (في خانة NULL). يعمل بالصدفة؛ أما استعمال متغير منفصل <code>path</code> فهو الطريقة السليمة.'],
      ['A <code>default:</code> case handles unknown options (getopt returns <code>\'?\'</code>).', 'أُضيفت الحالة <code>default:</code> لمعالجة الخيارات غير المعروفة (getopt تُرجع <code>\'?\'</code>).'],
      ['<code>perror(path)</code> gives the real reason (not found, permission denied, not a directory).', '<code>perror(path)</code> يعطي السبب الحقيقي (غير موجود، صلاحية مرفوضة، ليس مجلدًا).'],
      ['DT_UNKNOWN is handled with lstat().', 'تُعالَج الحالة DT_UNKNOWN بواسطة lstat().']
    ]),
    NOTE('tip', `Compiling with <code>-std=c11</code> hides some POSIX/BSD names (getopt, DT_DIR, lstat…). Either compile without <code>-std</code> (gcc's default, gnu17) or with <code>-std=gnu11</code>, or put <code>#define _DEFAULT_SOURCE</code> on the first line as above.`,
      `الترجمة بـ <code>-std=c11</code> تُخفي بعض أسماء POSIX/BSD (getopt، DT_DIR، lstat…). إما أن تترجم بدون <code>-std</code> (الافتراضي في gcc هو gnu17)، أو بـ <code>-std=gnu11</code>، أو تضع <code>#define _DEFAULT_SOURCE</code> في السطر الأول كما في الأعلى.`),

    H('Try it: practice terminal (simulated)', 'جرّب: طرفية تدريب (محاكاة)'),
    WIDGET('progsim', { cwd: '/home/student/TP2', chips: ['umask', 'gcc creat.c -o creat', './creat fich1.txt', './creat fich1.txt', 'ls -l fich1.txt', 'umask 077', 'gcc attributsInode.c -o attributsInode', './attributsInode notes.txt', 'gcc ls.c -o myls', './myls docs', 'gcc cp.c -o mycp', './mycp notes.txt copie.txt', 'gcc listdir.c -o listdir', './listdir -r .', './listdir -f .', './listdir -x'] }),

    H('Practice', 'تمارين'),
    REVEAL(['With umask 0022, what are the permissions of a file created with mode 0666? And of a directory created with 0777?', 'مع umask 0022، ما صلاحيات ملف أُنشئ بالقيمة 0666؟ وما صلاحيات مجلد أُنشئ بالقيمة 0777؟'],
      ['File: 0666 &amp; ~0022 = <b>0644</b> → <code>-rw-r--r--</code>. Directory: 0777 &amp; ~0022 = <b>0755</b> → <code>drwxr-xr-x</code>. That is why new files and folders usually look like this.', 'الملف: 0666 &amp; ~0022 = <b>0644</b> ← <code>-rw-r--r--</code>. المجلد: 0777 &amp; ~0022 = <b>0755</b> ← <code>drwxr-xr-x</code>. لهذا تظهر الملفات والمجلدات الجديدة عادةً هكذا.']),
    REVEAL(['Modify listdir so that, with option <code>-l</code>, it prints the size of each regular file next to its name.', 'عدّل listdir بحيث يطبع، مع الخيار <code>-l</code>، حجم كل ملف عادي بجانب اسمه.'],
      ['Add <code>l</code> to the option string, build the full path and call stat():', 'أضف <code>l</code> إلى سلسلة الخيارات، وكوّن المسار الكامل ثم استدعِ stat():'],
      String.raw`/* getopt(argc, argv, "rfl")  ->  case 'l': l = 1; break; */
if (l) {
    char full[4096];
    struct stat sb;
    snprintf(full, sizeof full, "%s/%s", path, entry->d_name);
    if (stat(full, &sb) == 0 && S_ISREG(sb.st_mode))
        printf("%-20s %lld bytes\n", entry->d_name, (long long) sb.st_size);
}`),
    QUIZ(['Mini-quiz TP2 Part II', 'اختبار قصير TP2 ج2'],
      Q('mcq', ['mode = 0766 and umask = 0022. What are the permissions of the new file?', 'mode = 0766 و umask = 0022. ما صلاحيات الملف الجديد؟'], ['0766', '0744', '0700', '0788'], 1,
        ['0766 &amp; ~0022 = 0744 (rwxr--r--): the w of group and others is removed.', '0766 &amp; ~0022 = 0744 (rwxr--r--): تُحذف w من المجموعة والآخرين.']),
      Q('mcq', ['Which macro tells you that a path is a directory?', 'أي ماكرو يخبرك أن المسار مجلد؟'], ['<code>S_ISREG(st_mode)</code>', '<code>S_ISDIR(st_mode)</code>', '<code>S_IRUSR</code>', '<code>DT_REG</code>'], 1,
        ['S_ISDIR is true for directories; S_ISREG for regular files.', 'S_ISDIR صحيح للمجلدات؛ و S_ISREG للملفات العادية.']),
      TF(['After the getopt loop, argv[optind] is the first non-option argument (if optind &lt; argc).', 'بعد حلقة getopt يكون argv[optind] أول معامل ليس خيارًا (إذا كان optind &lt; argc).'], true,
        ['True. That is how listdir finds the directory name.', 'صحيح. هكذا يجد listdir اسم المجلد.'])
    )
  ]
});

/* ============================ TP3 ============================ */
LESSONS.push({
  id: 'tp3', icon: '💽',
  title: ['TP3 — Partitioning and Mounting', 'TP3 — التقسيم والتركيب'],
  short: ['TP3 — Partitions & mount', 'TP3 — التقسيم والتركيب'],
  lead: ['Goal: understand disks, partitions and filesystems; format (ext2, ext3, vfat), mount, use and unmount them — safely.',
         'الهدف: فهم الأقراص والأقسام وأنظمة الملفات؛ تهيئتها (ext2، ext3، vfat) وتركيبها واستعمالها وفكّها — بأمان.'],
  blocks: [
    NOTE('danger', `<b>Read this first.</b> <code>mkfs</code> and <code>fdisk</code> <b>erase data permanently</b>. A wrong device name can destroy your operating system or your photos in one second.<br>
• Never practise on your personal USB key or on the computer's internal disk.<br>
• Learn here with the <b>simulator</b> (it only changes a fake disk in your browser).<br>
• For real commands, use a <b>Linux virtual machine</b> with a <b>disposable virtual disk</b> (see “Safe practice lab” below).<br>
• <b>Never guess</b> a device name. Check with <code>lsblk</code> every time. In this page, <code>/dev/DEVICE</code> is a placeholder, not a real name.<br>
• This website never runs real commands.`,
      `<b>اقرأ هذا أولًا.</b> الأمران <code>mkfs</code> و<code>fdisk</code> <b>يمحوان البيانات نهائيًا</b>. اسم جهاز خاطئ قد يدمّر نظام التشغيل أو صورك في ثانية واحدة.<br>
• لا تتدرّب أبدًا على مفتاح USB الشخصي ولا على القرص الداخلي للحاسوب.<br>
• تعلّم هنا باستعمال <b>المحاكي</b> (لا يغيّر إلا قرصًا وهميًا داخل متصفحك).<br>
• للأوامر الحقيقية استعمل <b>آلة Linux افتراضية</b> مع <b>قرص افتراضي يمكن التخلص منه</b> (انظر «مختبر التدريب الآمن» أدناه).<br>
• <b>لا تخمّن</b> اسم الجهاز أبدًا. تحقق بـ <code>lsblk</code> في كل مرة. في هذه الصفحة <code>/dev/DEVICE</code> مجرد مثال وليس اسمًا حقيقيًا.<br>
• هذا الموقع لا ينفّذ أي أمر حقيقي.`),

    H('A. Basic concepts', 'أ. المفاهيم الأساسية'),
    CARDS(
      { i: '💾', t: ['Disk', 'القرص'], d: ['A storage device (hard disk, SSD, USB key). Linux shows it as a file in /dev, e.g. /dev/sdb.', 'جهاز تخزين (قرص صلب، SSD، مفتاح USB). يظهره Linux كملف في /dev مثل /dev/sdb.'] },
      { i: '🧩', t: ['Partition', 'القسم (Partition)'], d: ['A slice of a disk used as an independent zone: /dev/sdb1, /dev/sdb2… Described in the partition table.', 'جزء من القرص يُستعمل كمنطقة مستقلة: /dev/sdb1، /dev/sdb2… موصوف في جدول الأقسام.'] },
      { i: '📚', t: ['Filesystem', 'نظام الملفات'], d: ['The way files and folders are organised inside a partition (ext2, ext3, FAT32…).', 'طريقة تنظيم الملفات والمجلدات داخل القسم (ext2، ext3، FAT32…).'] },
      { i: '🧹', t: ['Formatting', 'التهيئة (الفرمتة)'], d: ['Writing an empty filesystem on a partition (mkfs). Everything that was there becomes unreachable.', 'كتابة نظام ملفات فارغ على قسم (mkfs). كل ما كان موجودًا يصبح غير قابل للوصول.'] },
      { i: '🔗', t: ['Mounting', 'التركيب (Mount)'], d: ['Attaching a filesystem to a folder of the Linux tree so you can use its files.', 'ربط نظام ملفات بمجلد في شجرة Linux لكي تستعمل ملفاته.'] },
      { i: '📁', t: ['Mount point', 'نقطة التركيب'], d: ['The (usually empty) folder where the filesystem appears, e.g. /media/usb.', 'المجلد (الفارغ عادةً) الذي يظهر فيه نظام الملفات، مثل /media/usb.'] },
      { i: '⏏️', t: ['Unmounting', 'الفكّ (Umount)'], d: ['Detaching the filesystem: pending data is written to the device, then the folder is empty again.', 'فصل نظام الملفات: تُكتب البيانات المعلّقة على الجهاز، ثم يعود المجلد فارغًا.'] },
      { i: '🔌', t: ['USB storage', 'تخزين USB'], d: ['A USB key is a disk like any other: it has a partition table, partitions and filesystems.', 'مفتاح USB قرص كغيره: له جدول أقسام وأقسام وأنظمة ملفات.'] }
    ),
    P(`<b>Device vs mounted directory:</b> <code>/dev/sdb1</code> is the <b>device</b> (the raw partition, a special file you give to mkfs and mount). <code>/media/usb</code> is just a <b>directory</b>. Only after <code>mount /dev/sdb1 /media/usb</code> does the directory show the files stored on the device. Linux has <b>one single tree</b> starting at <code>/</code>: there are no C: or D: letters.`,
      `<b>الجهاز مقابل المجلد المركَّب:</b> <code>/dev/sdb1</code> هو <b>الجهاز</b> (القسم الخام، ملف خاص نعطيه لـ mkfs و mount). أما <code>/media/usb</code> فمجرد <b>مجلد</b>. فقط بعد الأمر <code>mount /dev/sdb1 /media/usb</code> يعرض المجلد الملفات المخزّنة على الجهاز. في Linux توجد <b>شجرة واحدة</b> تبدأ من <code>/</code>: لا توجد حروف مثل C: أو D:.`),
    CODE(String.raw` Physical disk  /dev/sdb   (the whole USB key)
 +----------------+------------------------------------+
 | /dev/sdb1      | /dev/sdb2                          |  <- partitions (fdisk)
 | FAT32          | ext3                               |  <- filesystems (mkfs)
 +-------+--------+-----------------+------------------+
         | mount                     | mount
         v                           v
   /media/fat32                /media/ext3                  <- mount points (mkdir)`, 'text', ['Disk → partitions → filesystems → mount points', 'القرص ← الأقسام ← أنظمة الملفات ← نقاط التركيب']),
    UL(['<code>sda</code> = 1st disk, <code>sdb</code> = 2nd disk (often the USB key), <code>sdb1</code> = 1st partition of sdb.', '<code>sda</code> = القرص الأول، <code>sdb</code> = القرص الثاني (غالبًا مفتاح USB)، <code>sdb1</code> = القسم الأول من sdb.'],
       ['NVMe disks: <code>nvme0n1p1</code>; SD cards: <code>mmcblk0p1</code>; disk images: <code>loop0p1</code>.', 'أقراص NVMe: <code>nvme0n1p1</code>؛ بطاقات SD: <code>mmcblk0p1</code>؛ صور الأقراص: <code>loop0p1</code>.'],
       ['Names can change between computers and even between boots: that is why you always check with <code>lsblk</code>.', 'قد تتغير الأسماء بين الحواسيب وحتى بين مرات الإقلاع: لهذا تتحقق دائمًا بـ <code>lsblk</code>.']),
    NOTE('info', `<b>Course tip — “lsblk: check /dev/loop on snap”.</b> On Ubuntu, <code>lsblk</code> and <code>mount</code> often show many small <code>loop0</code>, <code>loop1</code>… devices mounted on <code>/snap/...</code> (type <code>squashfs</code>). They are <b>snap application packages</b>, not disks and not your USB key: ignore them. Your key is the <b>sdX</b> device whose size matches the key and that appears only after you plug it in (compare <code>lsblk</code> before and after). Tip: <code>lsblk -e7</code> hides loop devices.`,
      `<b>نصيحة من الدرس — «lsblk: تحقق من /dev/loop الخاصة بـ snap».</b> في Ubuntu يعرض <code>lsblk</code> و<code>mount</code> غالبًا أجهزة صغيرة كثيرة <code>loop0</code> و<code>loop1</code>… مركّبة على <code>/snap/...</code> (من نوع <code>squashfs</code>). إنها <b>حزم تطبيقات snap</b>، وليست أقراصًا وليست مفتاح USB: تجاهلها. مفتاحك هو الجهاز <b>sdX</b> الذي يطابق حجمه حجم المفتاح ولا يظهر إلا بعد توصيله (قارن <code>lsblk</code> قبل التوصيل وبعده). نصيحة: <code>lsblk -e7</code> يُخفي أجهزة loop.`),
    WIDGET('mountdemo'),

    H('B. The commands', 'ب. الأوامر'),
    TABLE([['Command', 'الأمر'], ['Purpose', 'الغرض'], ['Example', 'مثال']],
      ['<code>mount</code>', ['Without arguments: list mounted filesystems. With arguments: mount a device on a folder.', 'بدون معاملات: يعرض أنظمة الملفات المركّبة. مع معاملات: يركّب جهازًا على مجلد.'], '<code>mount -t vfat /dev/DEVICE1 /media/usb</code>'],
      ['<code>umount</code>', ['Unmount (by device or by folder). Note: umount, not “unmount”.', 'فكّ التركيب (بالجهاز أو بالمجلد). انتبه: umount وليس «unmount».'], '<code>umount /media/usb</code>'],
      ['<code>fdisk -l</code>', ['List the disks and their partition tables.', 'عرض الأقراص وجداول أقسامها.'], '<code>sudo fdisk -l</code>'],
      ['<code>fdisk DEV</code>', ['Interactive partition editor for one disk (whole disk, not a partition).', 'محرر أقسام تفاعلي لقرص واحد (القرص كاملًا وليس قسمًا).'], '<code>sudo fdisk /dev/DEVICE</code>'],
      ['<code>lsblk</code>', ['Tree of block devices with sizes and mount points (<code>-f</code>: filesystems and labels).', 'شجرة الأجهزة الكتلية مع الأحجام ونقاط التركيب (<code>-f</code>: أنظمة الملفات والتسميات).'], '<code>lsblk -f</code>'],
      ['<code>mkfs</code>', ['Create a filesystem (format). <code>-t</code> type, <code>-L</code> label.', 'إنشاء نظام ملفات (تهيئة). <code>-t</code> النوع، <code>-L</code> التسمية.'], '<code>mkfs -t ext2 /dev/DEVICE1</code>'],
      ['<code>mkfs.ext2</code>', ['Same as <code>mkfs -t ext2</code>.', 'مثل <code>mkfs -t ext2</code>.'], '<code>mkfs.ext2 /dev/DEVICE1</code>'],
      ['<code>mkfs.ext3</code>', ['Create ext3 (ext2 + journal).', 'إنشاء ext3 (ext2 + سجل).'], '<code>mkfs.ext3 -L Ahmed /dev/DEVICE1</code>'],
      ['<code>mkfs.vfat</code>', ['Create FAT (<code>-F 32</code> for FAT32, <code>-n</code> for the label).', 'إنشاء FAT (<code>-F 32</code> لـ FAT32، و<code>-n</code> للتسمية).'], '<code>mkfs.vfat -F 32 /dev/DEVICE1</code>'],
      ['<code>dumpe2fs</code>', ['Show the superblock and block groups of an ext2/3/4 filesystem (<code>-h</code>: header only).', 'عرض الكتلة الفائقة ومجموعات الكتل لنظام ext2/3/4 (<code>-h</code>: الرأس فقط).'], '<code>dumpe2fs -h /dev/DEVICE1</code>'],
      ['<code>cal</code>', ['Print a calendar (used to create a test file).', 'طباعة تقويم (يُستعمل لإنشاء ملف تجريبي).'], '<code>cal &gt; /media/usb/fich</code>'],
      ['<code>mkdir</code>', ['Create a folder (a mount point). <code>-p</code>: also parents.', 'إنشاء مجلد (نقطة تركيب). <code>-p</code>: مع المجلدات الأب.'], '<code>mkdir /media/usb</code>'],
      ['<code>ls -l</code>', ['List files with details.', 'عرض الملفات مع التفاصيل.'], '<code>ls -l /media/usb</code>'],
      ['<code>sudo</code> / <code>sudo -i</code>', ['Run one command as root / open a root shell (prompt ends with #).', 'تنفيذ أمر واحد كمدير (root) / فتح shell بصلاحيات root (المِحَث ينتهي بـ #).'], '<code>sudo -i</code>']),
    NOTE('warn', `<code>sudo cal &gt; /media/usb/fich</code> fails with “Permission denied”: the redirection <code>&gt;</code> is done by <i>your</i> shell, not by sudo. Open a root shell with <code>sudo -i</code> first (as the TP asks: “run as root”), or use <code>cal | sudo tee /media/usb/fich</code>.`,
      `الأمر <code>sudo cal &gt; /media/usb/fich</code> يفشل برسالة «Permission denied»: لأن إعادة التوجيه <code>&gt;</code> ينفّذها الـ shell <i>الخاص بك</i> وليس sudo. افتح أولًا shell بصلاحيات root بالأمر <code>sudo -i</code> (كما يطلب الـ TP: «التنفيذ كـ root»)، أو استعمل <code>cal | sudo tee /media/usb/fich</code>.`),

    H('C. Filesystem types', 'ج. أنواع أنظمة الملفات'),
    TABLE([['', ''], ['FAT32 / VFAT', 'FAT32 / VFAT'], ['ext2', 'ext2'], ['ext3', 'ext3']],
      [['Origin', 'الأصل'], ['Microsoft (DOS/Windows)', 'Microsoft (DOS/Windows)'], ['Linux (1993)', 'Linux (1993)'], ['Linux (2001) = ext2 + journal', 'Linux (2001) = ext2 + سجل']],
      [['Journal', 'السجل (Journal)'], ['No', 'لا'], ['No', 'لا'], ['<b>Yes</b>', '<b>نعم</b>']],
      [['Unix permissions & owner', 'صلاحيات ومالك Unix'], ['No (simulated at mount time)', 'لا (تُحاكى عند التركيب)'], ['Yes', 'نعم'], ['Yes', 'نعم']],
      [['Max file size', 'أقصى حجم للملف'], ['4 GiB − 1 byte', '4 GiB ناقص بايت'], ['up to 2 TiB', 'حتى 2 TiB'], ['up to 2 TiB', 'حتى 2 TiB']],
      [['Works on', 'يعمل على'], ['Windows, macOS, Linux, TVs, cars…', 'Windows وmacOS وLinux والتلفاز والسيارات…'], ['Linux', 'Linux'], ['Linux', 'Linux']],
      [['After a crash', 'بعد انقطاع مفاجئ'], ['Long check, possible loss', 'فحص طويل وخسارة محتملة'], ['Long full check (fsck)', 'فحص كامل طويل (fsck)'], ['Quick: replay the journal', 'سريع: إعادة تطبيق السجل']],
      [['Typical use', 'الاستعمال المعتاد'], ['USB keys shared with Windows', 'مفاتيح USB المشتركة مع Windows'], ['Small/old Linux disks, /boot', 'أقراص Linux صغيرة/قديمة، /boot'], ['Linux disks (today ext4)', 'أقراص Linux (اليوم ext4)']]),
    P(`<b>FAT vs VFAT:</b> FAT is the original Microsoft format (8.3 names like <code>FICH.TXT</code>). VFAT adds long file names. In Linux, the driver is called <code>vfat</code>, so you mount FAT16/FAT32 with <code>-t vfat</code>.`,
      `<b>FAT مقابل VFAT:</b> الصيغة FAT هي الصيغة الأصلية من Microsoft (أسماء بنمط 8.3 مثل <code>FICH.TXT</code>). وVFAT تضيف الأسماء الطويلة. في Linux يُسمّى المشغّل <code>vfat</code>، لذا نركّب FAT16/FAT32 بـ <code>-t vfat</code>.`),
    P(`<b>What is a journal?</b> Before changing the disk, ext3 first writes in a special zone (the <b>journal</b>) what it is going to do. If the power is cut in the middle, at the next mount the system reads the journal and finishes or cancels the operation in seconds. ext2 has no journal, so after a crash it must check the whole disk (fsck), which is slow and can lose data.`,
      `<b>ما هو السجل (Journal)؟</b> قبل تعديل القرص، يكتب ext3 أولًا في منطقة خاصة (<b>السجل</b>) ما سيفعله. إذا انقطع التيار في المنتصف، يقرأ النظام السجل عند التركيب التالي ويُكمل العملية أو يلغيها في ثوانٍ. أما ext2 فليس له سجل، لذا يجب بعد الانقطاع فحص القرص كله (fsck)، وهذا بطيء وقد يُضيّع بيانات.`),

    H('D. mount and umount in practice', 'د. mount و umount عمليًا'),
    CODE(String.raw`lsblk                                      # 1. identify the device (size, model)
sudo mkdir /media/usb                      # 2. create an empty mount point
sudo mount -t vfat /dev/DEVICE1 /media/usb # 3. attach the filesystem
ls -l /media/usb                           # 4. the USB files appear here
sudo umount /media/usb                     # 5. detach (writes pending data)
ls -l /media/usb                           # 6. empty again: files stay on the USB`, 'bash', ['Mount / use / unmount (replace DEVICE after checking lsblk)', 'تركيب / استعمال / فكّ (استبدل DEVICE بعد التحقق بـ lsblk)']),
    UL(['<b>Why do USB files appear in /media/usb?</b> mount tells the kernel: “when someone opens a path under /media/usb, look inside the filesystem of /dev/DEVICE1 instead of the folder on the main disk”.', '<b>لماذا تظهر ملفات USB في /media/usb؟</b> يقول mount للنواة: «عندما يفتح أحد مسارًا تحت /media/usb، ابحث داخل نظام ملفات /dev/DEVICE1 بدل المجلد الموجود على القرص الرئيسي».'],
       ['<b>After umount</b>, the folder shows its own content again (usually nothing). If you had files inside the folder before mounting, they were only <i>hidden</i>, and reappear.', '<b>بعد umount</b> يعرض المجلد محتواه الخاص مجددًا (لا شيء عادةً). إذا كانت هناك ملفات داخل المجلد قبل التركيب فقد كانت <i>مخفية</i> فقط، وتعود للظهور.'],
       ['<b>The files are stored on the device</b>, not in the mount point. Mount the same partition on another folder (e.g. /media/usb2) and the same files are there.', '<b>الملفات مخزّنة على الجهاز</b> وليس في نقطة التركيب. ركّب القسم نفسه على مجلد آخر (مثل /media/usb2) وستجد الملفات نفسها.'],
       ['<b>“target is busy”</b>: a process uses the mount point (often your own shell after <code>cd /media/usb2</code>). Fix: <code>cd ~</code>, close programs; find the culprit with <code>fuser -vm /media/usb2</code> or <code>lsof +f -- /media/usb2</code>.', '<b>«target is busy»</b>: هناك عملية تستعمل نقطة التركيب (غالبًا الـ shell نفسه بعد <code>cd /media/usb2</code>). الحل: <code>cd ~</code> وأغلق البرامج؛ واعرف المسؤول بـ <code>fuser -vm /media/usb2</code> أو <code>lsof +f -- /media/usb2</code>.']),

    H('E. The three parts of TP3, step by step', 'هـ. الأجزاء الثلاثة لـ TP3 خطوة بخطوة'),
    DET('Part 1 — mount, fdisk -l, mount points', 'الجزء 1 — mount و fdisk -l ونقاط التركيب',
      TABLE(['#', ['Command', 'الأمر'], ['What you see / why', 'ماذا ترى / لماذا']],
        ['1', '<code>mount</code>', ['One line per mounted filesystem: <code>DEVICE on MOUNTPOINT type FSTYPE (options)</code>. You also see virtual filesystems (proc, sysfs, tmpfs) that live in memory. <code>findmnt</code> shows the same as a tree.', 'سطر لكل نظام ملفات مركّب: <code>DEVICE on MOUNTPOINT type FSTYPE (options)</code>. ترى أيضًا أنظمة ملفات افتراضية (proc، sysfs، tmpfs) موجودة في الذاكرة. الأمر <code>findmnt</code> يعرض الشيء نفسه كشجرة.']],
        ['2', ['(insert the key)', '(أدخل المفتاح)'], ['In the VM: attach the virtual USB/disk.', 'في الآلة الافتراضية: صِل مفتاح/قرص USB الافتراضي.']],
        ['3', '<code>mount</code>', ['A new line appears, e.g. <code>/dev/sdb1 on /media/student/XXXX type vfat (rw,nosuid,nodev,…)</code>: the desktop mounted the key automatically.', 'يظهر سطر جديد مثل <code>/dev/sdb1 on /media/student/XXXX type vfat (rw,nosuid,nodev,…)</code>: قام سطح المكتب بتركيب المفتاح تلقائيًا.']],
        ['4', '<code>umount /dev/DEVICE1</code>', ['Detach it before removing (otherwise unwritten data can be lost).', 'افصله قبل نزعه (وإلا قد تضيع بيانات لم تُكتب بعد).']],
        ['5', '<code>fdisk -l</code>', ['Each disk: size, sectors, model, <i>Disklabel type</i> (dos = MBR, gpt) and its partitions (Start, End, Size, Id, Type). The USB key is the disk whose size/model matches (e.g. /dev/sdb). Compare with the output before inserting it.', 'لكل قرص: الحجم والقطاعات والطراز و<i>Disklabel type</i> (dos = MBR، أو gpt) وأقسامه (Start وEnd وSize وId وType). مفتاح USB هو القرص الذي يطابق حجمه/طرازه (مثل /dev/sdb). قارن مع المخرجات قبل إدخاله.']],
        ['6', '<code>mkdir /media/usb</code>', ['An empty folder to use as mount point.', 'مجلد فارغ يُستعمل كنقطة تركيب.']],
        ['7', '<code>mount -t vfat /dev/DEVICE1 /media/usb</code>', ['Mount as FAT.', 'تركيب كنظام FAT.']],
        ['8', '<code>cal &gt; /media/usb/fich</code>', ['Creates the file fich <b>on the USB key</b>.', 'ينشئ الملف fich <b>على مفتاح USB</b>.']],
        ['9', '<code>ls -l /media/usb</code>', ['fich is listed.', 'يظهر fich في القائمة.']],
        ['10', '<code>umount /media/usb</code>', ['ls now shows an empty folder: the file is on the key, the folder was only a door.', 'يعرض ls الآن مجلدًا فارغًا: الملف على المفتاح، والمجلد كان مجرد باب.']],
        ['11', '<code>mkdir /media/usb2</code> + <code>mount … /media/usb2</code>', ['Mount the same partition somewhere else.', 'تركيب القسم نفسه في مكان آخر.']],
        ['12', '<code>ls -l /media/usb2</code>', ['<b>Yes</b>, fich is there: data belongs to the device, not to the mount point.', '<b>نعم</b>، fich موجود: البيانات تابعة للجهاز وليس لنقطة التركيب.']])),
    DET('Part 2 — ext2, busy target, ext3 + label, dumpe2fs, vfat', 'الجزء 2 — ext2، الهدف المشغول، ext3 + تسمية، dumpe2fs، vfat',
      TABLE(['#', ['Command', 'الأمر'], ['What you see / why', 'ماذا ترى / لماذا']],
        ['1', '<code>umount /media/usb2</code>', ['A mounted filesystem must never be formatted.', 'لا يجوز أبدًا تهيئة نظام ملفات مركّب.']],
        ['2', '<code>mkfs -t ext2 /dev/DEVICE1</code>', ['⚠️ Erases the partition and writes an empty ext2.', '⚠️ يمحو القسم ويكتب نظام ext2 فارغًا.']],
        ['3', '<code>mount /dev/DEVICE1 /media/usb2</code>', ['The type is detected automatically.', 'يُكتشف النوع تلقائيًا.']],
        ['4', '<code>ls -l /media/usb2</code>', ['Only <code>lost+found</code>: fich is gone (new empty filesystem). lost+found is where fsck puts recovered pieces of files.', 'فقط <code>lost+found</code>: اختفى fich (نظام ملفات جديد فارغ). المجلد lost+found هو المكان الذي يضع فيه fsck أجزاء الملفات المسترجَعة.']],
        ['5', '<code>mount | grep usb2</code>', ['… <code>type ext2</code>.', '… <code>type ext2</code>.']],
        ['6', '<code>cd /media/usb2</code>', ['Your shell now uses this folder.', 'أصبح الـ shell يستعمل هذا المجلد.']],
        ['7', '<code>umount /media/usb2</code>', ['<i>target is busy</i>: the folder is in use by your shell.', '<i>target is busy</i>: المجلد مستعمل من طرف الـ shell.']],
        ['8', '<code>cd ~</code> then <code>umount /media/usb2</code>', ['Leave the folder, then it works.', 'اخرج من المجلد، فينجح الأمر.']],
        ['9', '<code>mkfs.ext3 -L YourName /dev/DEVICE1</code>', ['ext3 with a label (volume name, max 16 characters).', 'ext3 مع تسمية (اسم المجلد، 16 حرفًا كحد أقصى).']],
        ['10', '<code>dumpe2fs</code>', ['Displays the superblock and block-group information of an ext2/ext3/ext4 filesystem.', 'يعرض معلومات الكتلة الفائقة ومجموعات الكتل لنظام ext2/ext3/ext4.']],
        ['11', '<code>dumpe2fs -h /dev/DEVICE1 | grep -i "volume name"</code>', ['<code>Filesystem volume name: YourName</code>', '<code>Filesystem volume name: YourName</code>']],
        ['12', '<code>dumpe2fs -h /dev/DEVICE1 | grep -i journal</code>', ['e.g. <code>Total journal size: 16M</code> (older versions print <code>Journal size:</code>; the value depends on the partition size).', 'مثلًا <code>Total journal size: 16M</code> (الإصدارات القديمة تطبع <code>Journal size:</code>؛ والقيمة تعتمد على حجم القسم).']],
        ['13', '<code>mount /dev/DEVICE1 /media/usb2</code>', ['', '']],
        ['14', '<code>mkfs -t vfat /dev/DEVICE1</code>', ['Refused: “… contains a mounted filesystem”. Formatting a filesystem in use would corrupt it.', 'مرفوض: «… contains a mounted filesystem». تهيئة نظام ملفات قيد الاستعمال قد تُتلفه.']],
        ['15', '<code>umount</code> then <code>mkfs -t vfat /dev/DEVICE1</code>', ['Now the key is FAT again, readable on Windows.', 'الآن عاد المفتاح FAT ويمكن قراءته على Windows.']])),
    DET('Part 3 — fdisk: primary, extended and logical partitions', 'الجزء 3 — fdisk: أقسام أساسية وممتدة ومنطقية',
      P(`With an MBR (dos) partition table, a disk can have at most <b>4 primary</b> partitions. To get more, one of them is an <b>extended</b> partition: an empty container that holds <b>logical</b> partitions, numbered from 5. The extended partition itself is never formatted or mounted.`,
        `مع جدول أقسام MBR (dos) يمكن أن يحتوي القرص على <b>4 أقسام أساسية</b> على الأكثر. للحصول على المزيد، يكون أحدها قسمًا <b>ممتدًا (extended)</b>: حاوية فارغة تضم أقسامًا <b>منطقية (logical)</b> مرقّمة ابتداءً من 5. القسم الممتد نفسه لا يُهيّأ ولا يُركَّب أبدًا.`),
      CODE(String.raw`/dev/DEVICE (USB key)
+------------+--------------------------------------------------+
| DEVICE1    | DEVICE2  EXTENDED (container only)               |
| primary    | +--------------+-------------------------------+ |
| 100M       | | DEVICE5      | DEVICE6                       | |
| FAT32      | | logical 100M | logical (rest of the disk)    | |
|            | | ext2         | ext3                          | |
|            | +--------------+-------------------------------+ |
+------------+--------------------------------------------------+`, 'text', ['Target layout of Part 3', 'التقسيم المطلوب في الجزء 3']),
      TABLE([['fdisk key', 'حرف fdisk'], ['Action', 'الإجراء']],
        ['<code>m</code>', ['Help menu: lists all commands (Q4).', 'قائمة المساعدة: تعرض كل الأوامر (السؤال 4).']],
        ['<code>p</code>', ['Print the partition table: disk size, identifier, partitions (Q5).', 'طباعة جدول الأقسام: حجم القرص، المعرّف، الأقسام (السؤال 5).']],
        ['<code>d</code>', ['Delete a partition (asks its number).', 'حذف قسم (يسأل عن رقمه).']],
        ['<code>n</code>', ['New partition: type p/e/l, number, first sector, last sector or <code>+100M</code>.', 'قسم جديد: النوع p/e/l، الرقم، القطاع الأول، القطاع الأخير أو <code>+100M</code>.']],
        ['<code>t</code>', ['Change the type ID: <code>c</code> = W95 FAT32 (LBA), <code>b</code> = W95 FAT32, <code>83</code> = Linux.', 'تغيير معرّف النوع: <code>c</code> = W95 FAT32 (LBA)، <code>b</code> = W95 FAT32، <code>83</code> = Linux.']],
        ['<code>l</code>', ['List known type IDs.', 'عرض معرّفات الأنواع المعروفة.']],
        ['<code>w</code>', ['<b>Write</b> the table to the disk and quit (nothing changes before w).', '<b>كتابة</b> الجدول على القرص والخروج (لا شيء يتغير قبل w).']],
        ['<code>q</code>', ['Quit <b>without</b> saving.', 'الخروج <b>بدون</b> حفظ.']]),
      CODE(String.raw`sudo umount /dev/DEVICE1          # 2. nothing may be mounted
sudo fdisk /dev/DEVICE            # 3. the WHOLE disk (no number!)
Command (m for help): m           # 4. help
Command (m for help): p           # 5. current table
Command (m for help): d           # 6. delete (repeat for each partition)
Command (m for help): n           # 7. new partition
Select (default p): p             #    primary
Partition number (1-4, default 1): <Enter>
First sector (...): <Enter>
Last sector, +/-sectors or +/-size{K,M,G,T,P}: +100M
Command (m for help): t           #    change its type
Hex code or alias: c              #    W95 FAT32 (LBA)
Command (m for help): n           # 8. extended = all remaining space
Select (default p): e
Partition number (2-4, default 2): <Enter>
First sector: <Enter>
Last sector: <Enter>
Command (m for help): n           # 9. 1st logical, 100M
Select (default p): l
First sector: <Enter>
Last sector: +100M
Command (m for help): n           # 10. 2nd logical, the rest
Select (default p): l
First sector: <Enter>
Last sector: <Enter>
Command (m for help): w           # 11. write and quit`, 'bash', ['fdisk session for Part 3 (in a VM, on a virtual disk only)', 'جلسة fdisk للجزء 3 (في آلة افتراضية وعلى قرص افتراضي فقط)']),
      NOTE('info', `<b>Important:</b> the <code>t</code> command only writes a <i>type label</i> in the partition table. It does <b>not</b> create the FAT32 filesystem. You still need <code>mkfs.vfat -F 32 /dev/DEVICE1</code> after <code>w</code>.`,
        `<b>مهم:</b> الأمر <code>t</code> يكتب فقط <i>معرّف النوع</i> في جدول الأقسام. ولا ينشئ نظام الملفات FAT32. لا بد بعد <code>w</code> من تنفيذ <code>mkfs.vfat -F 32 /dev/DEVICE1</code>.`),
      CODE(String.raw`sudo mkfs.vfat -F 32 /dev/DEVICE1      # FAT32 on the primary partition
sudo mkfs.ext2 /dev/DEVICE5            # 12. 1st logical -> ext2
sudo mkfs.ext3 /dev/DEVICE6            # 13. 2nd logical -> ext3
sudo mkdir /media/fat32 /media/ext2 /media/ext3          # 14
sudo mount /dev/DEVICE1 /media/fat32                     # 15
sudo mount /dev/DEVICE5 /media/ext2                      # 16
sudo mount /dev/DEVICE6 /media/ext3                      # 17
sudo touch /media/fat32/fich1 /media/ext2/fich2 /media/ext3/fich3   # 18-20
ls -l /media/fat32 /media/ext2 /media/ext3               # 21
sudo umount /media/fat32 /media/ext2 /media/ext3         # 22
sudo mount /dev/DEVICE5 /media/ext2                      # 23
ls -l /media/fat32 /media/ext2 /media/ext3               # 24`, 'bash', ['Steps 12–24', 'الخطوات 12–24']),
      P(`<b>Q24 — comparison with Q21:</b> only <code>/media/ext2</code> shows its file (<code>fich2</code> + <code>lost+found</code>). <code>/media/fat32</code> and <code>/media/ext3</code> are empty because their partitions are not mounted any more — but fich1 and fich3 still exist on the key.`,
        `<b>السؤال 24 — المقارنة مع السؤال 21:</b> فقط <code>/media/ext2</code> يعرض ملفه (<code>fich2</code> + <code>lost+found</code>). المجلدان <code>/media/fat32</code> و<code>/media/ext3</code> فارغان لأن قسميهما لم يعودا مركّبين — لكن fich1 و fich3 ما زالا موجودين على المفتاح.`)),

    H('Simulator: a virtual USB key you can break safely', 'المحاكي: مفتاح USB افتراضي يمكنك العبث به بأمان'),
    P(`Everything below happens in your browser on a <b>fake</b> 1000 MiB USB key called <code>/dev/sdz</code>. The system disk <code>/dev/sda</code> is protected, as a reminder that formatting it would destroy the OS. Start with <code>sudo -i</code> (root), then follow the TP. Type <code>help</code> for the list of commands.`,
      `كل ما يلي يحدث في متصفحك على مفتاح USB <b>وهمي</b> بحجم 1000 MiB اسمه <code>/dev/sdz</code>. القرص النظامي <code>/dev/sda</code> محميّ، لتذكيرك بأن تهيئته تدمّر نظام التشغيل. ابدأ بـ <code>sudo -i</code> (root)، ثم اتبع الـ TP. اكتب <code>help</code> لعرض قائمة الأوامر.`),
    WIDGET('disksim'),

    H('Safe practice lab with real commands', 'مختبر تدريب آمن بأوامر حقيقية'),
    OL(['Install <b>VirtualBox</b> (or GNOME Boxes / VMware) and create an <b>Ubuntu</b> virtual machine.', 'ثبّت <b>VirtualBox</b> (أو GNOME Boxes / VMware) وأنشئ آلة افتراضية <b>Ubuntu</b>.'],
       ['In the VM settings, add a <b>second virtual disk</b> of 1 GB (Storage → Add hard disk). Inside the VM it appears as a new empty disk — verify its name and size with <code>lsblk</code>.', 'في إعدادات الآلة أضف <b>قرصًا افتراضيًا ثانيًا</b> بحجم 1 GB (Storage ← Add hard disk). داخل الآلة يظهر كقرص جديد فارغ — تحقق من اسمه وحجمه بـ <code>lsblk</code>.'],
       ['Or, inside the VM, use a <b>disk image file</b> attached to a loop device (no hardware at all):', 'أو استعمل داخل الآلة <b>ملف صورة قرص</b> موصولًا بجهاز loop (بدون أي عتاد):']),
    CODE(String.raw`truncate -s 1G ~/fakeusb.img                       # a 1 GB empty file = our fake key
sudo losetup --find --show --partscan ~/fakeusb.img  # prints the name it got, e.g. /dev/loopN
lsblk                                               # CHECK: loopN has size 1G and no mountpoint
sudo fdisk /dev/loopN                               # partitions become /dev/loopNp1, p5, p6...
sudo mkfs.ext3 -L test /dev/loopNp1
sudo losetup -d /dev/loopN                          # detach when finished
rm ~/fakeusb.img                                    # delete the fake key`, 'bash', ['Disposable disk image (replace loopN by the name printed by losetup)', 'صورة قرص يمكن التخلص منها (استبدل loopN بالاسم الذي يطبعه losetup)']),
    NOTE('warn', `WSL is great for TP1 and TP2, but not for TP3: it cannot easily see USB disks and is not designed for partitioning. Use a real virtual machine for TP3.`,
      `بيئة WSL ممتازة لـ TP1 و TP2، لكنها غير مناسبة لـ TP3: لا ترى أقراص USB بسهولة وليست مصممة للتقسيم. استعمل آلة افتراضية حقيقية لـ TP3.`),

    QUIZ(['Mini-quiz TP3', 'اختبار قصير TP3'],
      Q('mcq', ['After <code>umount /media/usb</code>, where is the file fich?', 'بعد <code>umount /media/usb</code> أين يوجد الملف fich؟'],
        [['Deleted', 'محذوف'], ['Still on the USB partition', 'ما زال على قسم USB'], ['Moved to /media', 'نُقل إلى /media'], ['In the trash', 'في سلة المهملات']], 1,
        ['Unmounting only detaches the filesystem; the data stays on the device and comes back when you mount it again (anywhere).', 'الفكّ يفصل نظام الملفات فقط؛ تبقى البيانات على الجهاز وتعود عند التركيب مجددًا (في أي مكان).']),
      Q('mcq', ['Which filesystem has a journal?', 'أي نظام ملفات يملك سجلًا (journal)؟'], ['FAT32', 'ext2', 'ext3', 'vfat'], 2,
        ['ext3 = ext2 + journal.', 'ext3 = ext2 + سجل.']),
      TF(['The fdisk command <code>t</code> formats the partition in FAT32.', 'الأمر <code>t</code> في fdisk يهيّئ القسم بنظام FAT32.'], false,
        ['False: t only changes the type ID in the partition table. mkfs.vfat creates the filesystem.', 'خطأ: t يغيّر فقط معرّف النوع في جدول الأقسام. أما mkfs.vfat فهو الذي ينشئ نظام الملفات.'])
    )
  ]
});

/* ============================ SYSTEM CALLS REFERENCE ============================ */
LESSONS.push({
  id: 'syscalls', icon: '📘',
  title: ['System Calls Reference', 'مرجع استدعاءات النظام'],
  short: ['System calls reference', 'مرجع استدعاءات النظام'],
  lead: ['Every function of the TPs on one page: prototype, header, parameters, return value, example and common mistakes.',
         'كل دوال الأعمال التطبيقية في صفحة واحدة: النموذج، الملف الرأسي، المعاملات، القيمة المُرجَعة، مثال وأخطاء شائعة.'],
  blocks: [
    H('Library function, system call or shell command?', 'دالة مكتبة أم استدعاء نظام أم أمر shell؟'),
    TABLE([['', ''], ['Shell command', 'أمر shell'], ['Library function', 'دالة مكتبة'], ['System call', 'استدعاء نظام']],
      [['What', 'ما هو'], ['A program you type in the terminal', 'برنامج تكتبه في الطرفية'], ['C code inside libc, running in your process', 'شيفرة C داخل libc تعمل داخل عمليتك'], ['An entry point into the kernel', 'نقطة دخول إلى النواة']],
      [['Examples', 'أمثلة'], '<code>ls</code>, <code>cat</code>, <code>cp</code>, <code>mount</code>', '<code>printf</code>, <code>fopen</code>, <code>opendir</code>, <code>getopt</code>', '<code>open</code>, <code>read</code>, <code>write</code>, <code>stat</code>, <code>kill</code>'],
      [['Manual', 'الدليل'], '<code>man 1</code> / <code>man 8</code>', '<code>man 3</code>', '<code>man 2</code>'],
      [['Runs in', 'يعمل في'], ['Its own process', 'عمليته الخاصة'], ['User mode', 'وضع المستخدم'], ['Kernel mode', 'وضع النواة']]),
    P(`They are layers: the shell command <code>cat f</code> is a program; it calls library functions; the library finally calls the <code>read()</code> system call, and the kernel reads the disk. <code>opendir/readdir/closedir</code>, <code>getopt</code> and <code>signal</code> are library functions (readdir uses the <code>getdents64</code> system call internally); <code>access, open, read, write, close, stat, kill, pause</code> are system calls (with thin libc wrappers).`,
      `إنها طبقات: الأمر <code>cat f</code> برنامج؛ يستدعي دوال المكتبة؛ وتستدعي المكتبة في النهاية استدعاء النظام <code>read()</code>، فتقرأ النواة القرص. الدوال <code>opendir/readdir/closedir</code> و<code>getopt</code> و<code>signal</code> دوال مكتبة (تستعمل readdir داخليًا استدعاء النظام <code>getdents64</code>)؛ أما <code>access وopen وread وwrite وclose وstat وkill وpause</code> فهي استدعاءات نظام (مع أغلفة رقيقة في libc).`),

    H('Files', 'الملفات'),
    REF({ name: 'access()', kind: 'sys', header: '#include <unistd.h>', proto: 'int access(const char *pathname, int mode);',
      purpose: ['Check whether a file exists and whether the process may read, write or execute it.', 'التحقق من وجود ملف ومن إمكانية قراءته أو كتابته أو تنفيذه.'],
      params: [['pathname', 'path of the file', 'مسار الملف'], ['mode', 'F_OK, or a combination of R_OK | W_OK | X_OK', 'F_OK أو تركيبة من R_OK | W_OK | X_OK']],
      ret: ['0 if OK, -1 otherwise (errno = ENOENT, EACCES…).', '0 إذا كان كل شيء سليمًا، و -1 في غير ذلك (errno = ENOENT، EACCES…).'],
      example: 'if (access("notes.txt", R_OK) == 0)\n    puts("readable");',
      mistakes: [['Testing <code>if (access(f, F_OK))</code> as if it returned true when the file exists — it returns 0 (false) on success.', 'كتابة <code>if (access(f, F_OK))</code> وكأنها تُرجع «صحيح» عند وجود الملف — بينما تُرجع 0 (خطأ منطقيًا) عند النجاح.'], ['Using access() then open(): the file can change in between. Prefer opening and handling the error.', 'استعمال access() ثم open(): قد يتغير الملف بينهما. الأفضل الفتح مباشرة ومعالجة الخطأ.']] }),
    REF({ name: 'open()', kind: 'sys', header: '#include <fcntl.h>', proto: 'int open(const char *pathname, int flags, mode_t mode);',
      purpose: ['Open (and possibly create) a file and get a file descriptor.', 'فتح ملف (وإنشاؤه أحيانًا) والحصول على واصف ملف.'],
      params: [['pathname', 'path of the file', 'مسار الملف'], ['flags', 'O_RDONLY / O_WRONLY / O_RDWR + O_CREAT, O_EXCL, O_TRUNC, O_APPEND', 'O_RDONLY / O_WRONLY / O_RDWR + O_CREAT وO_EXCL وO_TRUNC وO_APPEND'], ['mode', 'permissions if the file is created (S_IRUSR…), filtered by umask', 'الصلاحيات إذا أُنشئ الملف (S_IRUSR…)، تُصفّى بالـ umask']],
      ret: ['A file descriptor ≥ 0, or -1 on error.', 'واصف ملف ≥ 0، أو -1 عند الخطأ.'],
      example: 'int fd = open("out.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);\nif (fd == -1) { perror("out.txt"); exit(EXIT_FAILURE); }',
      mistakes: [['Forgetting <code>mode</code> with O_CREAT: the permissions become random garbage.', 'نسيان <code>mode</code> مع O_CREAT: تصبح الصلاحيات عشوائية.'], ['Combining O_RDONLY | O_WRONLY instead of O_RDWR.', 'جمع O_RDONLY | O_WRONLY بدل O_RDWR.'], ['Typos like <code>0_RDONLY</code> (zero instead of letter O) → compile error.', 'أخطاء كتابة مثل <code>0_RDONLY</code> (صفر بدل حرف O) ← خطأ في الترجمة.']] }),
    REF({ name: 'read()', kind: 'sys', header: '#include <unistd.h>', proto: 'ssize_t read(int fd, void *buf, size_t count);',
      purpose: ['Read up to count bytes from fd into buf.', 'قراءة حتى count بايت من fd ووضعها في buf.'],
      params: [['fd', 'descriptor from open() (or 0 = keyboard)', 'الواصف من open() (أو 0 = لوحة المفاتيح)'], ['buf', 'address of the destination memory', 'عنوان الذاكرة الوجهة'], ['count', 'maximum number of bytes', 'أقصى عدد من البايتات']],
      ret: ['Number of bytes read (> 0), 0 at end of file, -1 on error.', 'عدد البايتات المقروءة (> 0)، و 0 عند نهاية الملف، و -1 عند الخطأ.'],
      example: 'char c;\nwhile (read(fd, &c, 1) > 0)\n    write(1, &c, 1);',
      mistakes: [['Loop with <code>!= 0</code>: infinite loop when read returns -1.', 'حلقة بالشرط <code>!= 0</code>: حلقة لا نهائية عندما تُرجع read القيمة -1.'], ['Assuming read always fills the whole buffer.', 'افتراض أن read تملأ الذاكرة المؤقتة كلها دائمًا.'], ['Passing <code>buf</code> instead of <code>&amp;buf</code> for a single char.', 'تمرير <code>buf</code> بدل <code>&amp;buf</code> لمتغير حرف واحد.']] }),
    REF({ name: 'write()', kind: 'sys', header: '#include <unistd.h>', proto: 'ssize_t write(int fd, const void *buf, size_t count);',
      purpose: ['Write count bytes from buf to fd.', 'كتابة count بايت من buf إلى fd.'],
      params: [['fd', '1 = stdout, 2 = stderr, or a descriptor from open()', '1 = stdout، 2 = stderr، أو واصف من open()'], ['buf', 'data to write', 'البيانات المراد كتابتها'], ['count', 'number of bytes', 'عدد البايتات']],
      ret: ['Number of bytes written (may be less than count), or -1.', 'عدد البايتات المكتوبة (قد يكون أقل من count)، أو -1.'],
      example: 'write(1, "Hello\\n", 6);   /* 6 bytes: H e l l o \\n */',
      mistakes: [['Ignoring partial writes (see write_all()).', 'تجاهل الكتابة الجزئية (انظر write_all()).'], ['Mixing with printf without fflush(stdout): wrong order when redirected.', 'خلطها مع printf بدون fflush(stdout): ترتيب خاطئ عند إعادة التوجيه.'], ['Wrong count, e.g. sizeof(pointer) instead of the string length.', 'عدد خاطئ، مثل sizeof(pointer) بدل طول السلسلة.']] }),
    REF({ name: 'close()', kind: 'sys', header: '#include <unistd.h>', proto: 'int close(int fd);',
      purpose: ['Release a file descriptor.', 'تحرير واصف ملف.'],
      params: [['fd', 'the descriptor to close', 'الواصف المراد إغلاقه']],
      ret: ['0 on success, -1 on error.', '0 عند النجاح، و -1 عند الخطأ.'],
      example: 'if (close(fd) == -1)\n    perror("close");',
      mistakes: [['Forgetting it in loops (Too many open files).', 'نسيانه داخل الحلقات (Too many open files).'], ['Closing twice the same fd, or using fd after close.', 'إغلاق الواصف نفسه مرتين، أو استعماله بعد الإغلاق.']] }),
    REF({ name: 'stat()', kind: 'sys', header: '#include <sys/stat.h>', proto: 'int stat(const char *pathname, struct stat *statbuf);',
      purpose: ['Get the attributes (inode information) of a file.', 'الحصول على خصائص الملف (معلومات الـ inode).'],
      params: [['pathname', 'path of the file', 'مسار الملف'], ['statbuf', 'address of a struct stat to fill', 'عنوان بنية struct stat لملئها']],
      ret: ['0 on success, -1 on error.', '0 عند النجاح، و -1 عند الخطأ.'],
      example: 'struct stat sb;\nif (stat("notes.txt", &sb) == 0)\n    printf("%lld bytes\\n", (long long) sb.st_size);',
      mistakes: [['Passing <code>sb</code> instead of <code>&amp;sb</code>.', 'تمرير <code>sb</code> بدل <code>&amp;sb</code>.'], ['Not checking argc before using argv[1].', 'عدم التحقق من argc قبل استعمال argv[1].'], ['Expecting symlink info: use lstat() for that.', 'انتظار معلومات الرابط الرمزي: استعمل lstat() لذلك.']] }),

    H('Directories and options', 'المجلدات والخيارات'),
    REF({ name: 'opendir()', kind: 'lib', header: '#include <dirent.h>', proto: 'DIR *opendir(const char *name);',
      purpose: ['Open a directory to read its entries.', 'فتح مجلد لقراءة عناصره.'],
      params: [['name', 'path of the directory', 'مسار المجلد']],
      ret: ['A DIR * pointer, or NULL on error.', 'مؤشر DIR *، أو NULL عند الخطأ.'],
      example: 'DIR *d = opendir(".");\nif (d == NULL) { perror("."); return 1; }',
      mistakes: [['Not checking NULL (crash in readdir).', 'عدم التحقق من NULL (توقف البرنامج في readdir).'], ['Using it on a regular file (fails with ENOTDIR).', 'استعمالها على ملف عادي (تفشل بالخطأ ENOTDIR).']] }),
    REF({ name: 'readdir()', kind: 'lib', header: '#include <dirent.h>', proto: 'struct dirent *readdir(DIR *dirp);',
      purpose: ['Return the next entry of the directory.', 'إرجاع العنصر التالي من المجلد.'],
      params: [['dirp', 'the stream returned by opendir()', 'المجرى الذي أرجعته opendir()']],
      ret: ['A pointer to a struct dirent (d_name, d_type, d_ino), or NULL when there are no more entries (or on error).', 'مؤشر إلى struct dirent (d_name وd_type وd_ino)، أو NULL عند انتهاء العناصر (أو عند الخطأ).'],
      example: 'struct dirent *e;\nwhile ((e = readdir(d)) != NULL)\n    puts(e->d_name);',
      mistakes: [['Forgetting that . and .. are returned too.', 'نسيان أن . و .. تُرجعان أيضًا.'], ['Relying on d_type without handling DT_UNKNOWN.', 'الاعتماد على d_type دون معالجة DT_UNKNOWN.'], ['Expecting alphabetical order.', 'انتظار ترتيب أبجدي.']] }),
    REF({ name: 'closedir()', kind: 'lib', header: '#include <dirent.h>', proto: 'int closedir(DIR *dirp);',
      purpose: ['Close a directory stream.', 'إغلاق مجرى مجلد.'],
      params: [['dirp', 'the stream to close', 'المجرى المراد إغلاقه']],
      ret: ['0 on success, -1 on error.', '0 عند النجاح، و -1 عند الخطأ.'],
      example: 'closedir(d);',
      mistakes: [['Calling it on NULL (when opendir failed).', 'استدعاؤها على NULL (عندما فشلت opendir).']] }),
    REF({ name: 'getopt()', kind: 'lib', header: '#include <unistd.h>', proto: 'int getopt(int argc, char *const argv[], const char *optstring);\nextern char *optarg;  extern int optind, opterr, optopt;',
      purpose: ['Parse command-line options such as -r -f (or -rf).', 'تحليل خيارات سطر الأوامر مثل -r -f (أو -rf).'],
      params: [['argc, argv', 'the arguments of main', 'معاملات main'], ['optstring', 'accepted letters; "o:" means -o takes a value (in optarg)', 'الحروف المقبولة؛ "o:" تعني أن -o يأخذ قيمة (في optarg)']],
      ret: ['The option letter, \'?\' for an unknown option, -1 when finished. Then argv[optind] is the first non-option argument.', 'حرف الخيار، و\'?\' لخيار غير معروف، و -1 عند الانتهاء. بعدها يكون argv[optind] أول معامل ليس خيارًا.'],
      example: 'while ((opt = getopt(argc, argv, "rf")) != -1)\n    switch (opt) { case \'r\': r = 1; break; case \'f\': f = 1; break; default: return 1; }',
      mistakes: [['Forgetting break in a case.', 'نسيان break في إحدى الحالات.'], ['Using argv[1] as the directory instead of argv[optind].', 'استعمال argv[1] كاسم المجلد بدل argv[optind].'], ['Compiling with strict -std=c11 without _DEFAULT_SOURCE / _POSIX_C_SOURCE.', 'الترجمة بـ -std=c11 الصارم بدون _DEFAULT_SOURCE / _POSIX_C_SOURCE.']] }),

    H('Signals (lecture notes)', 'الإشارات (ملخص الدرس)'),
    REF({ name: 'signal()', kind: 'lib', header: '#include <signal.h>', proto: 'void (*signal(int signum, void (*handler)(int)))(int);',
      purpose: ['Choose what happens when a signal arrives: call your handler function, ignore it (SIG_IGN) or default (SIG_DFL).', 'اختيار ما يحدث عند وصول إشارة: استدعاء دالتك المعالِجة، أو تجاهلها (SIG_IGN)، أو السلوك الافتراضي (SIG_DFL).'],
      params: [['signum', 'e.g. SIGINT (Ctrl+C), SIGTERM, SIGUSR1', 'مثل SIGINT (Ctrl+C)، SIGTERM، SIGUSR1'], ['handler', 'function void f(int sig), or SIG_IGN / SIG_DFL', 'دالة void f(int sig) أو SIG_IGN / SIG_DFL']],
      ret: ['The previous handler, or SIG_ERR on error.', 'المعالج السابق، أو SIG_ERR عند الخطأ.'],
      example: SRC.signals,
      mistakes: [['Calling non-safe functions like printf in the handler (use write or set a flag).', 'استدعاء دوال غير آمنة مثل printf داخل المعالج (استعمل write أو غيّر متغيرًا).'], ['SIGKILL and SIGSTOP cannot be caught.', 'لا يمكن اعتراض SIGKILL و SIGSTOP.'], ['For new code, sigaction() is more reliable than signal().', 'في الشيفرات الجديدة sigaction() أكثر موثوقية من signal().']] }),
    REF({ name: 'kill()', kind: 'sys', header: '#include <signal.h>', proto: 'int kill(pid_t pid, int sig);',
      purpose: ['Send a signal to a process (it does not necessarily kill it!).', 'إرسال إشارة إلى عملية (لا يقتلها بالضرورة!).'],
      params: [['pid', 'target process ID', 'رقم العملية الهدف'], ['sig', 'the signal, e.g. SIGTERM, SIGUSR1', 'الإشارة، مثل SIGTERM، SIGUSR1']],
      ret: ['0 on success, -1 on error (ESRCH: no such process, EPERM: not allowed).', '0 عند النجاح، و -1 عند الخطأ (ESRCH: لا توجد عملية، EPERM: غير مسموح).'],
      example: 'kill(1234, SIGUSR1);      /* shell: kill -USR1 1234 */',
      mistakes: [['pid 0 or -1 have special meanings (process group / all processes): be careful.', 'للقيمتين 0 و -1 معنى خاص (مجموعة العمليات / كل العمليات): احذر.']] }),
    REF({ name: 'pause()', kind: 'sys', header: '#include <unistd.h>', proto: 'int pause(void);',
      purpose: ['Put the process to sleep until a signal is caught.', 'تنويم العملية حتى تُلتقط إشارة.'],
      params: [],
      ret: ['Always -1 (errno = EINTR) after a handler has run.', 'دائمًا -1 (errno = EINTR) بعد تنفيذ المعالج.'],
      example: 'signal(SIGINT, handler);\npause();   /* waits for Ctrl+C */',
      mistakes: [['If the signal\'s action is to terminate (default), pause never returns: the process just ends.', 'إذا كان سلوك الإشارة هو الإنهاء (الافتراضي)، فلن تعود pause أبدًا: تنتهي العملية ببساطة.']] })
  ]
});

/* ============================ LINUX COMMANDS ============================ */
const cmdRow = (cmd, en, ar, ex, danger) => [`<code>${cmd}</code>${danger ? ' ⚠️' : ''}`, [en, ar], ex ? `<code>${ex}</code>` : ''];
LESSONS.push({
  id: 'commands', icon: '⌨️',
  title: ['Linux Commands Reference', 'مرجع أوامر Linux'],
  short: ['Linux commands', 'أوامر Linux'],
  lead: ['All the commands used in the TPs, grouped by topic. ⚠️ marks commands that can destroy data.',
         'كل الأوامر المستعملة في الأعمال التطبيقية مصنّفة حسب الموضوع. العلامة ⚠️ تعني أن الأمر قد يُتلف البيانات.'],
  blocks: [
    H('Navigation and files', 'التنقل والملفات'),
    TABLE([['Command', 'الأمر'], ['What it does', 'ماذا يفعل'], ['Example', 'مثال']],
      cmdRow('pwd', 'Print the current directory.', 'يطبع المجلد الحالي.', 'pwd'),
      cmdRow('ls', 'List files. -l details, -a hidden files, -i inode numbers.', 'يعرض الملفات. -l التفاصيل، -a الملفات المخفية، -i أرقام الـ inode.', 'ls -la'),
      cmdRow('cd', 'Change directory. cd .. = parent, cd ~ or cd = home.', 'تغيير المجلد. cd .. = المجلد الأب، cd ~ أو cd = المجلد الشخصي.', 'cd ~/TP2'),
      cmdRow('mkdir', 'Create a directory (-p: with parents).', 'إنشاء مجلد (-p: مع المجلدات الأب).', 'mkdir -p ~/TP2/tests'),
      cmdRow('touch', 'Create an empty file (or update its date).', 'إنشاء ملف فارغ (أو تحديث تاريخه).', 'touch fich1'),
      cmdRow('cat', 'Display the content of files.', 'عرض محتوى الملفات.', 'cat notes.txt'),
      cmdRow('echo', 'Print text; with > it writes into a file, >> appends.', 'طباعة نص؛ مع > يكتب في ملف، ومع >> يضيف في النهاية.', 'echo hello > f.txt'),
      cmdRow('cp / mv', 'Copy / move or rename.', 'نسخ / نقل أو إعادة تسمية.', 'cp a.txt b.txt'),
      cmdRow('rm', 'Delete files (no trash!). -r for directories.', 'حذف الملفات (بدون سلة مهملات!). -r للمجلدات.', 'rm fich1.txt', true),
      cmdRow('chmod', 'Change permissions (octal or symbolic).', 'تغيير الصلاحيات (ثماني أو رمزي).', 'chmod 644 notes.txt'),
      cmdRow('umask', 'Show or set the permission mask for new files.', 'عرض أو تعديل قناع الصلاحيات للملفات الجديدة.', 'umask'),
      cmdRow('wc', 'Count lines (-l), bytes (-c), characters (-m).', 'عدّ الأسطر (-l)، البايتات (-c)، الحروف (-m).', 'wc -c notes.txt'),
      cmdRow('man', 'Read the manual (q to quit).', 'قراءة الدليل (q للخروج).', 'man 2 open')),
    H('Compile and run', 'الترجمة والتشغيل'),
    TABLE([['Command', 'الأمر'], ['What it does', 'ماذا يفعل'], ['Example', 'مثال']],
      cmdRow('gcc', 'Compile C. -o name, -Wall -Wextra warnings, -g for debugging.', 'ترجمة C. -o الاسم، -Wall -Wextra للتحذيرات، -g للتنقيح.', 'gcc -Wall hello.c -o hello'),
      cmdRow('./prog', 'Run a program of the current folder.', 'تشغيل برنامج من المجلد الحالي.', './hello Ahmed'),
      cmdRow('echo $?', 'Exit status of the last command (0 = success).', 'حالة خروج آخر أمر (0 = نجاح).', 'echo $?'),
      cmdRow('gdb', 'Debugger: run step by step.', 'المنقّح: التنفيذ خطوة بخطوة.', 'gdb ./hello')),
    H('Disks and filesystems (TP3)', 'الأقراص وأنظمة الملفات (TP3)'),
    TABLE([['Command', 'الأمر'], ['What it does', 'ماذا يفعل'], ['Example', 'مثال']],
      cmdRow('sudo', 'Run one command as root (administrator).', 'تنفيذ أمر واحد كمدير (root).', 'sudo fdisk -l'),
      cmdRow('sudo -i', 'Open a root shell (exit to leave).', 'فتح shell بصلاحيات root (exit للخروج).', 'sudo -i'),
      cmdRow('lsblk', 'Tree of disks/partitions; -f shows filesystem types and labels.', 'شجرة الأقراص/الأقسام؛ -f يعرض أنواع أنظمة الملفات والتسميات.', 'lsblk -f'),
      cmdRow('fdisk -l', 'List partition tables.', 'عرض جداول الأقسام.', 'sudo fdisk -l'),
      cmdRow('fdisk', 'Edit the partition table of a disk (interactive).', 'تعديل جدول أقسام قرص (تفاعلي).', 'sudo fdisk /dev/DEVICE', true),
      cmdRow('mkfs', 'Format: create a filesystem. -t type, -L label.', 'تهيئة: إنشاء نظام ملفات. -t النوع، -L التسمية.', 'sudo mkfs -t ext2 /dev/DEVICE1', true),
      cmdRow('mkfs.ext2 / .ext3 / .vfat', 'Same, type in the name. vfat: -F 32, -n LABEL.', 'نفس الشيء، النوع في الاسم. vfat: -F 32، -n LABEL.', 'sudo mkfs.ext3 -L Ahmed /dev/DEVICE1', true),
      cmdRow('mount', 'List mounts, or mount DEVICE on DIR.', 'عرض التركيبات أو تركيب جهاز على مجلد.', 'sudo mount /dev/DEVICE1 /media/usb'),
      cmdRow('umount', 'Unmount (DEVICE or DIR).', 'فك التركيب (بالجهاز أو المجلد).', 'sudo umount /media/usb'),
      cmdRow('findmnt', 'Mounted filesystems as a tree.', 'أنظمة الملفات المركّبة على شكل شجرة.', 'findmnt'),
      cmdRow('blkid', 'Show UUID, type and label of partitions.', 'عرض UUID والنوع والتسمية للأقسام.', 'sudo blkid'),
      cmdRow('dumpe2fs', 'Details of an ext2/3/4 filesystem (-h header).', 'تفاصيل نظام ext2/3/4 (-h الرأس).', 'sudo dumpe2fs -h /dev/DEVICE1'),
      cmdRow('df -h', 'Free space of mounted filesystems.', 'المساحة الحرة لأنظمة الملفات المركّبة.', 'df -h'),
      cmdRow('cal', 'Print a calendar.', 'طباعة تقويم.', 'cal > /media/usb/fich'),
      cmdRow('fuser -vm', 'Who is using a mount point (busy target).', 'من يستعمل نقطة التركيب (الهدف المشغول).', 'sudo fuser -vm /media/usb2')),
    NOTE('danger', `Before any ⚠️ command: run <code>lsblk</code>, read the size and the mount points, and make sure the device is the disposable disk of your VM. Never copy a device name from a tutorial.`,
      `قبل أي أمر عليه ⚠️: نفّذ <code>lsblk</code> واقرأ الحجم ونقاط التركيب وتأكد أن الجهاز هو القرص القابل للتخلص منه في آلتك الافتراضية. لا تنسخ أبدًا اسم جهاز من درس على الإنترنت.`)
  ]
});

/* ============================ PRACTICE ============================ */
LESSONS.push({
  id: 'practice', icon: '🎯',
  title: ['Practice Exercises', 'التمارين التطبيقية'],
  short: ['Practice', 'تمارين'],
  lead: ['Test yourself on every TP. Each answer comes with an explanation.', 'اختبر نفسك في كل TP. كل إجابة مرفقة بشرح.'],
  blocks: [
    H('TP1 — C under Linux', 'TP1 — لغة C تحت Linux'),
    QUIZ(['TP1 quiz', 'اختبار TP1'],
      Q('mcq', ['What is argv[0]?', 'ما هو argv[0]؟'], [['The first user argument', 'أول معامل من المستخدم'], ['The program name as typed', 'اسم البرنامج كما كُتب'], ['The number of arguments', 'عدد المعاملات'], ['Always NULL', 'دائمًا NULL']], 1,
        ['argv[0] holds the command itself (e.g. "./hello").', 'يحتوي argv[0] على الأمر نفسه (مثل "./hello").']),
      Q('out', ['What does this print for <code>./hello Ahmed Sara</code>?', 'ماذا يطبع هذا للأمر <code>./hello Ahmed Sara</code>؟'], ['Bonjour Ahmed', 'Bonjour Ahmed Sara', 'Bonjour Sara', 'Bonjour Inconnu!'], 0,
        ['Only argv[1] ("Ahmed") is printed; Sara is ignored.', 'يُطبع argv[1] فقط ("Ahmed")؛ ويُتجاهل Sara.'], SRC.hello2),
      Q('err', ['Find the error:', 'اكتشف الخطأ:'], [['The loop should start at i = 1', 'يجب أن تبدأ الحلقة من i = 1'], ['printf needs &amp;', 'تحتاج printf إلى &amp;'], ['argc must be argc-1', 'يجب أن يكون argc هو argc-1'], ['Nothing is wrong', 'لا يوجد خطأ']], 0,
        ['Starting at 0 prints “Bonjour ./hello” too: argv[0] is the program name.', 'البدء من 0 يطبع أيضًا «Bonjour ./hello»: لأن argv[0] هو اسم البرنامج.'],
        'for (int i = 0; i < argc; i++)\n    printf("Bonjour %s\\n", argv[i]);'),
      TF(['<code>./hello "Ahmed Ali"</code> gives argc = 3.', '<code>./hello "Ahmed Ali"</code> يعطي argc = 3.'], false,
        ['False: the quotes make ONE argument, so argc = 2.', 'خطأ: علامات التنصيص تجعلهما معاملًا واحدًا، إذن argc = 2.']),
      Q('mcq', ['You get <code>hello: command not found</code>. Why?', 'ظهرت لك الرسالة <code>hello: command not found</code>. لماذا؟'], [['gcc failed', 'فشل gcc'], ['The current folder is not in PATH: type ./hello', 'المجلد الحالي ليس في PATH: اكتب ./hello'], ['hello.c has an error', 'في hello.c خطأ'], ['You need sudo', 'تحتاج إلى sudo']], 1,
        ['The shell searches only PATH folders; ./ gives the location explicitly.', 'يبحث الـ shell في مجلدات PATH فقط؛ و ./ تحدد المكان صراحة.']),
      Q('mcq', ['What does <code>echo $?</code> show after a program that ends with <code>return 0;</code>?', 'ماذا يعرض <code>echo $?</code> بعد برنامج ينتهي بـ <code>return 0;</code>؟'], ['0', '1', 'Bonjour', '$?'], 0,
        ['$? is the exit status of the last command: here 0 (success).', '$? هي حالة خروج آخر أمر: هنا 0 (نجاح).'])
    ),

    H('TP2 Part I — system calls', 'TP2 ج1 — استدعاءات النظام'),
    QUIZ(['TP2 Part I quiz', 'اختبار TP2 ج1'],
      Q('mcq', ['Which flag makes every write go to the end of the file?', 'أي راية تجعل كل كتابة تتم في نهاية الملف؟'], ['O_TRUNC', 'O_APPEND', 'O_EXCL', 'O_CREAT'], 1,
        ['O_APPEND = append mode, like >> in the shell.', 'O_APPEND = وضع الإضافة، مثل >> في الـ shell.']),
      Q('mcq', ['open() returns -1. How do you print the reason?', 'أرجعت open() القيمة -1. كيف تطبع السبب؟'], ['printf(fd)', 'perror("open")', 'exit(-1)', 'close(fd)'], 1,
        ['perror prints your text + the message of errno, e.g. “open: No such file or directory”.', 'تطبع perror نصّك + رسالة errno، مثل «open: No such file or directory».']),
      Q('err', ['What is wrong with this loop?', 'ما المشكلة في هذه الحلقة؟'], [['Nothing', 'لا شيء'], ['If read returns -1 the loop never ends', 'إذا أرجعت read القيمة -1 لا تنتهي الحلقة'], ['write must use fd 0', 'يجب أن تستعمل write الواصف 0'], ['buf must be an int', 'يجب أن يكون buf من نوع int']], 1,
        ['-1 != 0 is true → infinite loop. Use > 0.', '-1 != 0 صحيح ← حلقة لا نهائية. استعمل > 0.'], 'while (read(fd, &c, 1) != 0)\n    write(1, &c, 1);'),
      Q('out', ['A file contains <code>abc</code> followed by a newline. What does taille print?', 'ملف يحتوي <code>abc</code> متبوعًا بسطر جديد. ماذا يطبع taille؟'], ['3 octet(s)', '4 octet(s)', '5 octet(s)', '0 octet(s)'], 1,
        ['a, b, c and \\n = 4 bytes: the newline is counted.', 'a وb وc و\\n = 4 بايتات: السطر الجديد محسوب.']),
      TF(['A file descriptor returned by open() can be 0.', 'واصف الملف الذي تُرجعه open() يمكن أن يكون 0.'], true,
        ['True, if fd 0 was closed before: open returns the lowest free number. That is why the error test is == -1, not == 0.', 'صحيح، إذا كان fd 0 مغلقًا من قبل: تُرجع open أصغر رقم متاح. لهذا يكون اختبار الخطأ == -1 وليس == 0.']),
      Q('mcq', ['How many bytes does the Arabic word “سلام” take in UTF-8?', 'كم بايتًا تأخذ الكلمة العربية «سلام» في UTF-8؟'], ['4', '6', '8', '16'], 2,
        ['Each Arabic letter is 2 bytes: 4 × 2 = 8.', 'كل حرف عربي = 2 بايت: 4 × 2 = 8.'])
    ),

    H('TP2 Part II — files and directories', 'TP2 ج2 — الملفات والمجلدات'),
    QUIZ(['TP2 Part II quiz', 'اختبار TP2 ج2'],
      Q('mcq', ['Running <code>./creat fich1.txt</code> a second time prints:', 'تشغيل <code>./creat fich1.txt</code> للمرة الثانية يطبع:'], ['Nothing', 'open: File exists', 'open: Permission denied', 'Segmentation fault'], 1,
        ['O_CREAT | O_EXCL fails with EEXIST when the file exists.', 'يفشل O_CREAT | O_EXCL بالخطأ EEXIST عند وجود الملف.']),
      Q('mcq', ['What is the octal value of <code>drwxr-x---</code>?', 'ما القيمة الثمانية لـ <code>drwxr-x---</code>؟'], ['750', '755', '740', '570'], 0,
        ['rwx = 7, r-x = 5, --- = 0 → 750.', 'rwx = 7، r-x = 5، --- = 0 ← 750.']),
      Q('mcq', ['Which stat field is shown as the date by <code>ls -l</code>?', 'أي حقل من stat يعرضه <code>ls -l</code> كتاريخ؟'], ['st_atime', 'st_mtime', 'st_ctime', 'st_nlink'], 1,
        ['ls -l shows the last modification time, st_mtime.', 'يعرض ls -l تاريخ آخر تعديل، أي st_mtime.']),
      Q('out', ['Directory contains a.txt and sub/. Output of <code>./listdir -r .</code>?', 'المجلد يحتوي a.txt و sub/. ما مخرجات <code>./listdir -r .</code>؟'], ['a.txt', 'sub', '. .. sub (in some order)', 'a.txt sub'], 2,
        ['-r shows directories only, and . and .. are directories too.', '-r يعرض المجلدات فقط، و . و .. مجلدات أيضًا.']),
      TF(['With O_TRUNC, if the destination exists its old content is kept and new data is added at the end.', 'مع O_TRUNC، إذا كانت الوجهة موجودة يبقى محتواها القديم وتُضاف البيانات الجديدة في النهاية.'], false,
        ['False: O_TRUNC empties the file first. Adding at the end is O_APPEND.', 'خطأ: O_TRUNC يُفرغ الملف أولًا. أما الإضافة في النهاية فهي O_APPEND.']),
      Q('err', ['What can crash here?', 'ما الذي قد يتسبب في توقف البرنامج هنا؟'], [['getpwuid may return NULL', 'قد تُرجع getpwuid القيمة NULL'], ['%s is wrong', '%s خاطئ'], ['st_uid does not exist', 'st_uid غير موجود'], ['Nothing', 'لا شيء']], 0,
        ['If the uid has no name (file from another machine), getpwuid returns NULL and ->pw_name crashes.', 'إذا لم يكن للـ uid اسم (ملف من جهاز آخر) تُرجع getpwuid القيمة NULL فيتوقف البرنامج عند ->pw_name.'],
        'printf("Owner: %s\\n", getpwuid(sb.st_uid)->pw_name);')
    ),

    H('TP3 — partitioning and mounting', 'TP3 — التقسيم والتركيب'),
    QUIZ(['TP3 quiz', 'اختبار TP3'],
      Q('mcq', ['What does <code>mount</code> without arguments do?', 'ماذا يفعل <code>mount</code> بدون معاملات؟'], [['Mounts all USB keys', 'يركّب كل مفاتيح USB'], ['Lists the mounted filesystems', 'يعرض أنظمة الملفات المركّبة'], ['Formats the disk', 'يهيّئ القرص'], ['Shows the help', 'يعرض المساعدة']], 1,
        ['Each line: device on mountpoint type fstype (options).', 'كل سطر: device on mountpoint type fstype (options).']),
      Q('mcq', ['<code>umount /media/usb2</code> says “target is busy”. The most likely cause?', 'الأمر <code>umount /media/usb2</code> يقول «target is busy». ما السبب الأرجح؟'], [['The key is full', 'المفتاح ممتلئ'], ['Your shell is inside /media/usb2', 'الـ shell موجود داخل /media/usb2'], ['The filesystem is ext2', 'نظام الملفات هو ext2'], ['You are root', 'أنت root']], 1,
        ['A process (often your shell after cd) uses the mount point. cd ~ then retry.', 'هناك عملية (غالبًا الـ shell بعد cd) تستعمل نقطة التركيب. نفّذ cd ~ ثم أعد المحاولة.']),
      Q('mcq', ['With an MBR table, logical partitions are numbered from…', 'مع جدول MBR تُرقّم الأقسام المنطقية ابتداءً من…'], ['1', '4', '5', '0'], 2,
        ['1–4 are reserved for primary/extended partitions; logical ones start at 5.', '1–4 محجوزة للأقسام الأساسية/الممتدة؛ وتبدأ المنطقية من 5.']),
      TF(['You can format a partition while it is mounted.', 'يمكنك تهيئة قسم وهو مركّب.'], false,
        ['False: mkfs refuses (“contains a mounted filesystem”). Unmount first.', 'خطأ: يرفض mkfs («contains a mounted filesystem»). افكك التركيب أولًا.']),
      Q('mcq', ['Which command shows the label and the journal size of an ext3 partition?', 'أي أمر يعرض التسمية وحجم السجل لقسم ext3؟'], ['fdisk -l', 'dumpe2fs -h', 'mount', 'cal'], 1,
        ['dumpe2fs reads the ext superblock: “Filesystem volume name” and “Journal size”.', 'يقرأ dumpe2fs الكتلة الفائقة لـ ext: «Filesystem volume name» و«Journal size».']),
      Q('mcq', ['You write a file in /media/usb while NOTHING is mounted there. Where does it go?', 'كتبت ملفًا في /media/usb بينما لا يوجد أي تركيب هناك. أين يذهب؟'], [['On the USB key', 'على مفتاح USB'], ['On the main system disk, in the folder', 'على القرص الرئيسي للنظام، داخل المجلد'], ['Nowhere: error', 'لا مكان: خطأ'], ['In RAM only', 'في الذاكرة فقط']], 1,
        ['Without a mount, /media/usb is an ordinary folder of the root filesystem. The file will be hidden (not deleted) when you mount something there.', 'بدون تركيب، /media/usb مجلد عادي في نظام الملفات الجذري. سيُخفى الملف (دون حذفه) عندما تركّب شيئًا هناك.'])
    ),

    H('Programming exercises', 'تمارين برمجة'),
    REVEAL(['<b>wc-lite:</b> write a program that prints, for each file, its number of lines (count the <code>\\n</code> bytes).', '<b>wc-lite:</b> اكتب برنامجًا يطبع لكل ملف عدد أسطره (عُدّ البايتات <code>\\n</code>).'],
      ['Same structure as taille.c, but increment only when the byte is a newline:', 'نفس بنية taille.c، لكن زِد العدّاد فقط عندما يكون البايت سطرًا جديدًا:'],
      String.raw`long lines = 0;
char c;
ssize_t n;
while ((n = read(fd, &c, 1)) > 0)
    if (c == '\n')
        lines++;
printf("%s : %ld line(s)\n", argv[i], lines);`),
    REVEAL(['<b>append:</b> write <code>./append text file</code> that adds “text” and a newline at the end of “file” (create it if needed, permissions 0644).', '<b>append:</b> اكتب <code>./append text file</code> الذي يضيف «text» وسطرًا جديدًا في نهاية «file» (مع إنشائه عند الحاجة بصلاحيات 0644).'],
      ['Use O_APPEND so the kernel always writes at the end:', 'استعمل O_APPEND لكي تكتب النواة دائمًا في النهاية:'],
      String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <fcntl.h>

int main(int argc, char *argv[])
{
    if (argc != 3) {
        fprintf(stderr, "Usage: %s <text> <file>\n", argv[0]);
        return EXIT_FAILURE;
    }
    int fd = open(argv[2], O_WRONLY | O_CREAT | O_APPEND, 0644);
    if (fd == -1) { perror(argv[2]); return EXIT_FAILURE; }
    if (write(fd, argv[1], strlen(argv[1])) == -1 || write(fd, "\n", 1) == -1)
        perror("write");
    close(fd);
    return EXIT_SUCCESS;
}`),
    REVEAL(['<b>type:</b> for each argument, print “file”, “directory” or “other” using stat().', '<b>type:</b> لكل معامل، اطبع «file» أو «directory» أو «other» باستعمال stat().'],
      ['Use the S_ISREG / S_ISDIR macros:', 'استعمل الماكرو S_ISREG / S_ISDIR:'],
      String.raw`for (int i = 1; i < argc; i++) {
    struct stat sb;
    if (stat(argv[i], &sb) == -1) { perror(argv[i]); continue; }
    if (S_ISREG(sb.st_mode))      printf("%s: file\n", argv[i]);
    else if (S_ISDIR(sb.st_mode)) printf("%s: directory\n", argv[i]);
    else                          printf("%s: other\n", argv[i]);
}`),
    REVEAL(['<b>countdir:</b> print how many regular files and how many directories a folder contains (without . and ..).', '<b>countdir:</b> اطبع كم ملفًا عاديًا وكم مجلدًا يحتوي مجلد ما (بدون . و ..).'],
      ['Skip "." and ".." with strcmp, then test d_type:', 'تجاوز "." و ".." باستعمال strcmp، ثم اختبر d_type:'],
      String.raw`int files = 0, dirs = 0;
struct dirent *e;
while ((e = readdir(dir)) != NULL) {
    if (strcmp(e->d_name, ".") == 0 || strcmp(e->d_name, "..") == 0)
        continue;
    if (e->d_type == DT_REG) files++;
    else if (e->d_type == DT_DIR) dirs++;
}
printf("%d file(s), %d directory(ies)\n", files, dirs);`),

    H('TP-style revision questions', 'أسئلة مراجعة على نمط الـ TP'),
    REVEAL(['What do argc and argv represent?', 'ماذا يمثّل argc و argv؟'],
      ['argc is the number of command-line words including the program name; argv is the array of those words as strings: argv[0] = program name, argv[1..argc-1] = arguments, argv[argc] = NULL.', 'argc هو عدد كلمات سطر الأوامر بما فيها اسم البرنامج؛ و argv مصفوفة هذه الكلمات كسلاسل نصية: argv[0] = اسم البرنامج، argv[1..argc-1] = المعاملات، argv[argc] = NULL.']),
    REVEAL(['Give the role of F_OK, R_OK, W_OK, X_OK.', 'اذكر دور F_OK و R_OK و W_OK و X_OK.'],
      ['F_OK: the file exists. R_OK / W_OK / X_OK: the process has read / write / execute permission. access() returns 0 if all requested checks pass, -1 otherwise.', 'F_OK: الملف موجود. R_OK / W_OK / X_OK: للعملية صلاحية القراءة / الكتابة / التنفيذ. تُرجع access() القيمة 0 إذا نجحت كل الاختبارات المطلوبة، و -1 في غير ذلك.']),
    REVEAL(['What is the default umask and what is its relation with the permissions of fich1.txt?', 'ما قيمة الـ umask الافتراضية وما علاقتها بصلاحيات fich1.txt؟'],
      ['Usually 0022 (or 0002 on Ubuntu, check with <code>umask</code>). Real permissions = mode &amp; ~umask: 0766 &amp; ~0022 = 0744 (-rwxr--r--).', 'غالبًا 0022 (أو 0002 في Ubuntu، تحقق بالأمر <code>umask</code>). الصلاحيات الحقيقية = mode &amp; ~umask: 0766 &amp; ~0022 = 0744 (-rwxr--r--).']),
    REVEAL(['What is the role of stat()?', 'ما دور stat()؟'],
      ['It fills a struct stat with the attributes of a file (type, permissions, owner, group, size, links, dates) taken from its inode, without needing read permission on the file.', 'تملأ بنية struct stat بخصائص الملف (النوع، الصلاحيات، المالك، المجموعة، الحجم، الروابط، التواريخ) المأخوذة من الـ inode، دون الحاجة إلى صلاحية قراءة الملف.']),
    REVEAL(['Why can\'t we unmount the key after <code>cd /media/usb2</code>?', 'لماذا لا يمكن فك تركيب المفتاح بعد <code>cd /media/usb2</code>؟'],
      ['Because the shell\'s current directory is inside the mounted filesystem: it is “busy”. Leave it (cd ~) and unmount again.', 'لأن المجلد الحالي للـ shell موجود داخل نظام الملفات المركّب: فهو «مشغول». اخرج منه (cd ~) ثم أعد فك التركيب.']),
    REVEAL(['Why does mkfs refuse to format a mounted partition?', 'لماذا يرفض mkfs تهيئة قسم مركّب؟'],
      ['The kernel is using that filesystem (cached data, open files). Writing a new filesystem underneath would corrupt everything; mkfs protects you and asks you to unmount first.', 'النواة تستعمل نظام الملفات ذاك (بيانات مؤقتة، ملفات مفتوحة). كتابة نظام ملفات جديد تحته ستُتلف كل شيء؛ لذلك يحميك mkfs ويطلب فك التركيب أولًا.'])
  ]
});

/* ============================ PAST EXAM (Test TP 2023/2024, Sujet A) ============================ */
/* Source: "Test TP (Sujet A)", SYS02 L3 ACAD A/B/C, 2023/2024, 45 min.
   The model answer below was compiled with gcc -Wall -Wextra -std=c11 (no warning) and run on Ubuntu. */
SRC.examSkeleton = String.raw`/* Fichiers d'entêtes */
<Code0 : the #include lines>

<Code1>   /* function FILE_INFO          */
<Code2>   /* function DIRECTORY_CONTENT  */

int main(int argc, char *argv[]) {
    /* Variables */
    int fd1, fd2;
    int opt;
    char buf;
    <Code3>   /* open File1 and File2      */
    <Code4>   /* getopt loop: -a -b -c -d  */
    return EXIT_SUCCESS;
}`;

SRC.examHeaders = String.raw`#define _DEFAULT_SOURCE   /* optional: getopt/d_ino visible even with -std=c11 */
#include <stdio.h>        /* printf, perror, fprintf              */
#include <sys/stat.h>     /* stat, S_ISREG, S_ISDIR, S_IRUSR...   */
#include <fcntl.h>        /* open, O_RDONLY, O_CREAT...           */
#include <stdlib.h>       /* exit, EXIT_SUCCESS, EXIT_FAILURE     */
#include <unistd.h>       /* read, write, close, getopt           */
#include <pwd.h>          /* getpwuid, struct passwd              */
#include <dirent.h>       /* opendir, readdir, closedir, dirent   */
#include <time.h>         /* ctime                                */`;

SRC.examCode1 = String.raw`/* <Code1> : show information about a file, from its name */
void FILE_INFO(char *file)
{
    struct stat sb;
    if (stat(file, &sb) == -1) {
        perror(file);
        exit(1);
    }                                   /* <- close the if HERE */
    printf("Nom de fichier : %s\n", file);
    printf("Droits d'acces (mode octal) : %o\n", sb.st_mode & 0777);
    if (S_ISREG(sb.st_mode))
        printf("%s est un fichier regulier\n", file);
    else if (S_ISDIR(sb.st_mode))
        printf("%s est un repertoire\n", file);
    printf("Numero d'inode : %lu\n", (unsigned long) sb.st_ino);
    struct passwd *pw = getpwuid(sb.st_uid);
    printf("Owner : %s\n", pw ? pw->pw_name : "?");
    printf("Derniere modification : %s", ctime(&sb.st_mtime)); /* ctime ends with \n */
}`;

SRC.examCode2 = String.raw`/* <Code2> : list a directory: names AND inode numbers */
void DIRECTORY_CONTENT(char *name_dir)
{
    DIR *d;
    struct dirent *dir;
    d = opendir(name_dir);
    if (d == NULL) {
        perror(name_dir);
        return;
    }
    while ((dir = readdir(d)) != NULL)
        printf("%-20s inode %lu\n", dir->d_name, (unsigned long) dir->d_ino);
    closedir(d);
}`;

SRC.examCode3 = String.raw`/* <Code3> : File1 read only; File2 write + truncate + create with 644 */
fd1 = open("File1", O_RDONLY);
if (fd1 == -1) {
    perror("File1");
    exit(EXIT_FAILURE);
}
fd2 = open("File2", O_WRONLY | O_CREAT | O_TRUNC,
           S_IRUSR | S_IWUSR | S_IRGRP | S_IROTH);      /* = 0644 rw-r--r-- */
if (fd2 == -1) {
    perror("File2");
    close(fd1);
    exit(EXIT_FAILURE);
}`;

SRC.examCode4 = String.raw`/* <Code4> : options -a -b -c -d */
ssize_t n;                          /* declare it with the other variables */
while ((opt = getopt(argc, argv, "abcd")) != -1) {
    switch (opt) {
    case 'a':                       /* copy File1 -> File2 */
        while ((n = read(fd1, &buf, 1)) > 0)
            write(fd2, &buf, 1);
        if (n == -1)
            perror("read");
        printf("done\n");
        break;
    case 'b':
        FILE_INFO("File1");
        break;
    case 'c':
        DIRECTORY_CONTENT(".");     /* "." = current directory */
        break;
    case 'd':
        FILE_INFO("File2");
        break;
    default:                        /* '?' : unknown option */
        fprintf(stderr, "Usage: %s [-a] [-b] [-c] [-d]\n", argv[0]);
        exit(EXIT_FAILURE);
    }
}
close(fd1);
close(fd2);`;

SRC.examFull = [SRC.examHeaders, '', SRC.examCode1, '', SRC.examCode2, '',
  'int main(int argc, char *argv[])\n{\n    int fd1, fd2;\n    int opt;\n    char buf;\n    ssize_t n;\n',
  SRC.examCode3.split('\n').map(l => '    ' + l).join('\n'), '',
  SRC.examCode4.split('\n').filter(l => !l.startsWith('ssize_t')).map(l => '    ' + l).join('\n'),
  '    return EXIT_SUCCESS;\n}'].join('\n');

LESSONS.push({
  id: 'exam', icon: '📝',
  title: ['Past Exam — Test TP 2023/2024 (Sujet A)', 'امتحان سابق — اختبار الأعمال التطبيقية 2023/2024 (الموضوع A)'],
  short: ['Past exam (Test TP)', 'امتحان سابق'],
  lead: ['A real SYS02 practical test (L3 ACAD A, B, C — 45 minutes), solved step by step, with the traps of the answer key that circulates among students.',
         'اختبار تطبيقي حقيقي في SYS02 (L3 ACAD A وB وC — 45 دقيقة)، محلول خطوة بخطوة، مع الفخاخ الموجودة في التصحيح المتداول بين الطلبة.'],
  blocks: [
    NOTE('info', `<b>Exam format.</b> 45 minutes. Phones must be switched off (a phone that is on = exclusion). <b>All documents are allowed except the Internet</b>. <b>Exercise 1 (14 pts)</b>: complete a C program. <b>Exercise 2 (6 pts)</b>: multiple choice — <b>a wrong answer cancels the right answer in the same question</b>, so do not tick at random.`,
      `<b>شكل الامتحان.</b> 45 دقيقة. يجب إطفاء الهاتف (هاتف مشتعل = إقصاء). <b>كل الوثائق مسموحة ما عدا الإنترنت</b>. <b>التمرين 1 (14 نقطة)</b>: إكمال برنامج C. <b>التمرين 2 (6 نقاط)</b>: اختيار من متعدد — <b>الإجابة الخاطئة تُلغي الإجابة الصحيحة في نفس السؤال</b>، فلا تختر عشوائيًا.`),

    H('How the marks are given (and how to win them)', 'كيف تُمنح النقاط (وكيف تربحها)'),
    P(`The marking scheme gives <b>0.25 point per correct line</b>: each <code>#include</code>, each variable declaration, each <code>if</code>, each <code>perror</code>, each <code>case</code>… So you can get many points even if your program is not perfect. Write <b>every</b> line, cleanly.`,
      `سلّم التنقيط يعطي <b>0.25 نقطة لكل سطر صحيح</b>: كل <code>#include</code>، كل تصريح متغير، كل <code>if</code>، كل <code>perror</code>، كل <code>case</code>… لذلك يمكنك جمع نقاط كثيرة حتى لو لم يكن برنامجك مثاليًا. اكتب <b>كل</b> الأسطر وبوضوح.`),
    UL(['<b>Bring printed documents</b>: your corrected TP programs (cat, taille, creat, attributsInode, listdir with getopt) and this site (Ctrl+P prints the open lesson).', '<b>أحضر وثائق مطبوعة</b>: برامج الـ TP المصحّحة (cat وtaille وcreat وattributsInode وlistdir مع getopt) وهذا الموقع (Ctrl+P يطبع الدرس المفتوح).'],
       ['Learn the <b>header table</b> below: in this exam the 8 headers alone were worth <b>2 points</b>.', 'احفظ <b>جدول الملفات الرأسية</b> أدناه: في هذا الامتحان كانت الملفات الرأسية الثمانية وحدها تساوي <b>نقطتين</b>.'],
       ['Always pair a call with its error test: <code>if (x == -1) { perror(...); exit(...); }</code> — each line is a point.', 'قرن دائمًا كل استدعاء باختبار خطئه: <code>if (x == -1) { perror(...); exit(...); }</code> — كل سطر نقطة.'],
       ['For the MCQ, tick only what you are sure of.', 'في أسئلة الاختيار، اختر فقط ما أنت متأكد منه.']),

    H('Exercise 1 (14 pts) — complete the program', 'التمرين 1 (14 نقطة) — أكمل البرنامج'),
    CODE(SRC.examSkeleton, 'c', ['The skeleton given in the exam', 'الهيكل المعطى في الامتحان']),
    TABLE([['Part', 'الجزء'], ['What it must do (exam text)', 'ما يجب أن يفعله (نص الامتحان)']],
      ['<code>Code0</code>', ['The header files (<i>fichiers d’entêtes</i>).', 'الملفات الرأسية.']],
      ['<code>Code1</code>', ['Function <code>FILE_INFO(char *file)</code>: display information about a file from its name (name, octal permissions, regular file or directory, inode number, owner, date of last modification).', 'الدالة <code>FILE_INFO(char *file)</code>: عرض معلومات ملف انطلاقًا من اسمه (الاسم، الصلاحيات بالثماني، ملف عادي أو مجلد، رقم الـ inode، المالك، تاريخ آخر تعديل).']],
      ['<code>Code2</code>', ['Function <code>DIRECTORY_CONTENT(char *name_dir)</code>: walk through a directory and show its content (<b>names and inodes</b>).', 'الدالة <code>DIRECTORY_CONTENT(char *name_dir)</code>: تصفّح مجلد وعرض محتواه (<b>الأسماء وأرقام الـ inode</b>).']],
      ['<code>Code3</code>', ['Open <code>File1</code> <b>read only</b>. Open <code>File2</code> for <b>writing, overwriting</b> its content; if it does not exist, <b>create</b> it with permissions <b>644</b>.', 'فتح <code>File1</code> <b>للقراءة فقط</b>. فتح <code>File2</code> <b>للكتابة مع مسح</b> محتواه؛ وإن لم يكن موجودًا <b>يُنشأ</b> بالصلاحيات <b>644</b>.']],
      ['<code>Code4</code>', ['A <code>getopt</code> loop: <code>-a</code> copy File1 into File2 · <code>-b</code> info about File1 · <code>-c</code> content of the <b>current directory</b> · <code>-d</code> info about File2.', 'حلقة <code>getopt</code>: <code>-a</code> نسخ File1 في File2 · <code>-b</code> معلومات File1 · <code>-c</code> محتوى <b>المجلد الحالي</b> · <code>-d</code> معلومات File2.']]),

    H3('Code0 — which header for which function?', 'Code0 — أي ملف رأسي لأي دالة؟'),
    TABLE([['Header', 'الملف الرأسي'], ['Gives you', 'يوفّر لك']],
      ['<code>&lt;stdio.h&gt;</code>', ['printf, fprintf, perror', 'printf وfprintf وperror']],
      ['<code>&lt;stdlib.h&gt;</code>', ['exit, EXIT_SUCCESS, EXIT_FAILURE', 'exit وEXIT_SUCCESS وEXIT_FAILURE']],
      ['<code>&lt;fcntl.h&gt;</code>', ['open, O_RDONLY, O_WRONLY, O_CREAT, O_TRUNC…', 'open وO_RDONLY وO_WRONLY وO_CREAT وO_TRUNC…']],
      ['<code>&lt;unistd.h&gt;</code>', ['read, write, close, access, getopt, optind', 'read وwrite وclose وaccess وgetopt وoptind']],
      ['<code>&lt;sys/stat.h&gt;</code>', ['stat, struct stat, S_ISREG, S_ISDIR, S_IRUSR…', 'stat وstruct stat وS_ISREG وS_ISDIR وS_IRUSR…']],
      ['<code>&lt;pwd.h&gt;</code>', ['getpwuid, struct passwd (owner name)', 'getpwuid وstruct passwd (اسم المالك)']],
      ['<code>&lt;dirent.h&gt;</code>', ['opendir, readdir, closedir, DIR, struct dirent', 'opendir وreaddir وclosedir وDIR وstruct dirent']],
      ['<code>&lt;time.h&gt;</code>', ['ctime (turns st_mtime into readable text)', 'ctime (تحوّل st_mtime إلى نص مقروء)']]),
    REVEAL(['Write Code0 (the headers).', 'اكتب Code0 (الملفات الرأسية).'],
      ['8 headers × 0.25 = 2 points. The <code>#define</code> line is optional; it only matters if you compile with <code>-std=c11</code>.', '8 ملفات × 0.25 = نقطتان. سطر <code>#define</code> اختياري؛ يفيد فقط إذا ترجمت بـ <code>-std=c11</code>.'],
      SRC.examHeaders),

    H3('Code1 — FILE_INFO', 'Code1 — الدالة FILE_INFO'),
    P(`This is <b>attributsInode.c</b> from TP2 Part II turned into a function, plus two new fields: <code>st_ino</code> (inode number) and <code>st_mtime</code> printed with <code>ctime()</code>.`,
      `هذا هو البرنامج <b>attributsInode.c</b> من TP2 الجزء الثاني محوَّلًا إلى دالة، مع حقلين جديدين: <code>st_ino</code> (رقم الـ inode) و<code>st_mtime</code> يُطبع بالدالة <code>ctime()</code>.`),
    REVEAL(['Write Code1.', 'اكتب Code1.'],
      ['Close the <code>if</code> right after <code>exit(1)</code>. Print the inode with <code>%lu</code> and a cast. <code>ctime()</code> already ends with <code>\\n</code>.', 'أغلق الـ <code>if</code> مباشرة بعد <code>exit(1)</code>. اطبع الـ inode بـ <code>%lu</code> مع تحويل النوع. الدالة <code>ctime()</code> تنتهي أصلًا بـ <code>\\n</code>.'],
      SRC.examCode1),

    H3('Code2 — DIRECTORY_CONTENT', 'Code2 — الدالة DIRECTORY_CONTENT'),
    P(`This is <b>listdir</b> from TP2 Part II. <code>struct dirent</code> contains <code>d_name</code> (name) <b>and</b> <code>d_ino</code> (inode number): the exam asks for both.`,
      `هذا هو البرنامج <b>listdir</b> من TP2 الجزء الثاني. البنية <code>struct dirent</code> تحتوي <code>d_name</code> (الاسم) <b>و</b><code>d_ino</code> (رقم الـ inode): والامتحان يطلب الاثنين.`),
    REVEAL(['Write Code2.', 'اكتب Code2.'],
      ['opendir → readdir in a loop until NULL → closedir. Test opendir against NULL.', 'opendir ← readdir في حلقة حتى NULL ← closedir. اختبر opendir مقابل NULL.'],
      SRC.examCode2),

    H3('Code3 — the two open() calls', 'Code3 — استدعاءا open()'),
    TABLE([['Exam words', 'كلمات الامتحان'], ['C translation', 'الترجمة إلى C']],
      [['“read only”', '«قراءة فقط»'], '<code>O_RDONLY</code>'],
      [['“writing”', '«كتابة»'], '<code>O_WRONLY</code> (or <code>O_RDWR</code>)'],
      [['“overwriting its content”', '«مع مسح محتواه»'], '<code>O_TRUNC</code>'],
      [['“if it does not exist it is created”', '«إن لم يوجد يُنشأ»'], '<code>O_CREAT</code> + a 3rd argument (mode)'],
      [['“permissions 644”', '«الصلاحيات 644»'], '<code>0644</code> = <code>S_IRUSR | S_IWUSR | S_IRGRP | S_IROTH</code> = rw-r--r--']),
    REVEAL(['Write Code3.', 'اكتب Code3.'],
      ['Note the <b>leading 0</b> in <code>0644</code>: without it, 644 is a decimal number (= 01204 in octal) and the permissions are wrong.', 'انتبه إلى <b>الصفر في البداية</b> في <code>0644</code>: بدونه يكون 644 عددًا عشريًا (= 01204 بالثماني) وتكون الصلاحيات خاطئة.'],
      SRC.examCode3),

    H3('Code4 — the getopt loop', 'Code4 — حلقة getopt'),
    REVEAL(['Write Code4.', 'اكتب Code4.'],
      ['The option string is <code>"abcd"</code> (no colons: no option takes a value). Copy with a <code>read() &gt; 0</code> loop. The <b>current directory</b> is <code>"."</code>.', 'سلسلة الخيارات هي <code>"abcd"</code> (بدون نقطتين: لا يأخذ أي خيار قيمة). انسخ بحلقة <code>read() &gt; 0</code>. <b>المجلد الحالي</b> هو <code>"."</code>.'],
      SRC.examCode4),

    DET('The complete program (compiles with gcc -Wall -Wextra -std=c11, no warning)', 'البرنامج الكامل (يُترجَم بـ gcc -Wall -Wextra -std=c11 دون أي تحذير)',
      CODE(SRC.examFull, 'c', 'exam.c'),
      CODE(String.raw`gcc -Wall -Wextra exam.c -o exam
printf "Salam\n" > File1
./exam -a -b          # copy, then info about File1
cat File2
./exam -c             # list the current directory
./exam -x             # unknown option`, 'bash', ['Test it in Linux / WSL / a VM', 'جرّبه في Linux / WSL / آلة افتراضية']),
      OUT(String.raw`done
Nom de fichier : File1
Droits d'acces (mode octal) : 644
File1 est un fichier regulier
Numero d'inode : 26
Owner : student
Derniere modification : Thu Dec 10 21:21:01 2026
$ cat File2
Salam
$ ./exam -c
.                    inode 18
..                   inode 1
File1                inode 26
File2                inode 27
exam                 inode 25
$ ./exam -x
./exam: invalid option -- 'x'
Usage: ./exam [-a] [-b] [-c] [-d]`, ['Real output on Ubuntu (inode numbers and dates will differ for you)', 'مخرجات حقيقية على Ubuntu (أرقام الـ inode والتواريخ ستختلف عندك)'])),

    H('⚠️ The answer key that circulates has mistakes', '⚠️ التصحيح المتداول فيه أخطاء'),
    P(`The “corrigé” shared with the exam gives the points, but its code would <b>not compile</b> or would not do what the text asks. Learn the correct version — and use this list to train your eye: “find the error” questions are common.`,
      `التصحيح المتداول مع الامتحان يبيّن النقاط، لكن شيفرته <b>لا تُترجَم</b> أو لا تفعل ما يطلبه النص. تعلّم النسخة الصحيحة — واستعمل هذه القائمة لتدريب عينك: أسئلة «اكتشف الخطأ» شائعة.`),
    TABLE([['In the key', 'في التصحيح'], ['Problem', 'المشكلة'], ['Correct', 'الصحيح']],
      ['<code>exit(1); printf("Nom…");</code> inside the same <code>{ }</code>', ['The if is never closed: the information is printed only… never (exit happens first).', 'الـ if لا يُغلق أبدًا: المعلومات لا تُطبع أبدًا (exit تحدث أولًا).'], '<code>exit(1); }</code> then the printf lines'],
      ['<code>printf("%d", st_ino)</code>', ['st_ino is <code>ino_t</code> (unsigned long): wrong format, gcc warning.', 'st_ino من النوع <code>ino_t</code> (unsigned long): صيغة خاطئة وتحذير من gcc.'], '<code>%lu</code> + <code>(unsigned long)</code>'],
      ['<code>ctime(&amp;sb.st_mtime)););</code>', ['<code>sb</code> does not exist (the variable is StatusBuffer) and <code>);</code> is doubled: compile error.', '<code>sb</code> غير موجود (المتغير هو StatusBuffer) و<code>);</code> مكررة: خطأ ترجمة.'], '<code>ctime(&amp;StatusBuffer.st_mtime));</code>'],
      ['<code>getpwuid(...)-&gt;pw_name</code>', ['Crashes if the uid has no user name (NULL).', 'ينهار إذا لم يكن للـ uid اسم مستخدم (NULL).'], 'test the pointer first'],
      ['DIRECTORY_CONTENT prints only <code>d_name</code>', ['The text asks for names <b>and inodes</b>.', 'النص يطلب الأسماء <b>وأرقام الـ inode</b>.'], 'also print <code>d_ino</code>'],
      ['<code>O_RDWR | O_CREAT</code>, mode = rwx rw- rw-', ['No <code>O_TRUNC</code> → old content is not erased if File2 was longer. Mode is 0766, not 644.', 'بدون <code>O_TRUNC</code> ← لا يُمسح المحتوى القديم إذا كان File2 أطول. والصلاحيات 0766 وليست 644.'], '<code>O_WRONLY | O_CREAT | O_TRUNC, 0644</code>'],
      ['<code>getopt(argc, argv, "abcd::")</code>', ['<code>d::</code> means “-d takes an <b>optional</b> value” (GNU extension). Not asked.', '<code>d::</code> تعني «الخيار -d يأخذ قيمة <b>اختيارية</b>» (امتداد GNU). غير مطلوب.'], '<code>"abcd"</code>'],
      ['<code>while (read(...) != 0)</code>', ['If read fails (-1), infinite loop.', 'إذا فشلت read (-1) تصبح الحلقة لا نهائية.'], '<code>while ((n = read(...)) &gt; 0)</code>'],
      ['<code>DIRECTORY_CONTENTE("../EXAMEN")</code>', ['The text says <b>current</b> directory.', 'النص يقول المجلد <b>الحالي</b>.'], '<code>DIRECTORY_CONTENT(".")</code>'],
      ['<code>Usage: %s [-t nsecs] [-n] name</code>, <code>Return</code>', ['Copied from the man page example; <code>Return</code> with a capital R does not compile.', 'منسوخ من مثال صفحة الدليل؛ و<code>Return</code> بحرف كبير لا تُترجَم.'], 'own usage message, <code>return</code>']),

    H3('Trap questions on this program', 'أسئلة فخ حول هذا البرنامج'),
    REVEAL(['You run <code>./exam -b</code> only. What happens to File2?', 'شغّلت <code>./exam -b</code> فقط. ماذا يحدث لـ File2؟'],
      ['It is <b>emptied</b> (or created empty): Code3 opens it with O_TRUNC <b>before</b> the options are read, whatever the option.', 'يُفرَّغ (أو يُنشأ فارغًا): Code3 يفتحه بـ O_TRUNC <b>قبل</b> قراءة الخيارات، مهما كان الخيار.']),
    REVEAL(['<code>./exam -a -a</code>: is File1 copied twice?', '<code>./exam -a -a</code>: هل يُنسخ File1 مرتين؟'],
      ['No. After the first copy the offset of fd1 is at the end of File1, so the second loop reads 0 bytes at once. It prints “done” twice but copies once (use lseek(fd1, 0, SEEK_SET) to restart).', 'لا. بعد النسخة الأولى يكون موضع fd1 في نهاية File1، فتقرأ الحلقة الثانية 0 بايت فورًا. تطبع «done» مرتين لكنها تنسخ مرة واحدة (استعمل lseek(fd1, 0, SEEK_SET) للعودة إلى البداية).']),
    REVEAL(['Is <code>./exam -ab</code> the same as <code>./exam -a -b</code>?', 'هل <code>./exam -ab</code> هو نفسه <code>./exam -a -b</code>؟'],
      ['Yes: getopt accepts grouped options. It returns \'a\' then \'b\', in that order.', 'نعم: تقبل getopt الخيارات المجمّعة. تُرجع \'a\' ثم \'b\' بهذا الترتيب.']),
    REVEAL(['File1 does not exist. What is printed and what is the exit status?', 'الملف File1 غير موجود. ماذا يُطبع وما حالة الخروج؟'],
      ['<code>File1: No such file or directory</code> (from perror), and <code>echo $?</code> shows 1 (EXIT_FAILURE). No option is processed.', '<code>File1: No such file or directory</code> (من perror)، و<code>echo $?</code> يعرض 1 (EXIT_FAILURE). لا يُعالج أي خيار.']),
    REVEAL(['With umask 022, what are the permissions of a new File2? And with umask 077?', 'مع umask 022 ما صلاحيات ملف File2 جديد؟ ومع umask 077؟'],
      ['022: 0644 &amp; ~022 = <b>644</b> (rw-r--r--). 077: 0644 &amp; ~077 = <b>600</b> (rw-------). The umask can only remove rights.', '022: ‏0644 &amp; ~022 = <b>644</b> ‏(rw-r--r--). 077: ‏0644 &amp; ~077 = <b>600</b> ‏(rw-------). الـ umask يستطيع فقط نزع الصلاحيات.']),

    H('Exercise 2 (6 pts) — multiple choice', 'التمرين 2 (6 نقاط) — اختيار من متعدد'),
    P(`The real questions of the exam. The disk in questions 4–6 is a <b>16 GB</b> disk. Click an answer to check it.`,
      `الأسئلة الحقيقية للامتحان. القرص في الأسئلة 4–6 قرص بحجم <b>16 GB</b>. اضغط على إجابة للتحقق منها.`),
    QUIZ(['Test TP 2023/2024 — Exercise 2', 'اختبار 2023/2024 — التمرين 2'],
      Q('mcq', ['(0.5) Which command formats a partition?', '(0.5) أي أمر يهيّئ (يُفرمت) قسمًا؟'], ['fdisk', 'mkfs', 'dumpe2fs'], 1,
        ['mkfs writes a filesystem. fdisk only edits the partition table; dumpe2fs only reads ext2/3/4 information.', 'mkfs يكتب نظام ملفات. fdisk يعدّل جدول الأقسام فقط؛ وdumpe2fs يقرأ فقط معلومات ext2/3/4.']),
      TF(['(0.5) <code>dumpe2fs</code> gives information about <b>any</b> filesystem.', '(0.5) <code>dumpe2fs</code> يعطي معلومات عن <b>أي</b> نظام ملفات.'], false,
        ['False: only ext2/ext3/ext4. On vfat it says “Bad magic number in super-block” (you saw it in TP3 Part 2).', 'خطأ: فقط ext2/ext3/ext4. على vfat يقول «Bad magic number in super-block» (رأيته في TP3 الجزء 2).']),
      Q('mcq', ['(0.5) What is the <code>lost+found</code> directory for?', '(0.5) ما فائدة المجلد <code>lost+found</code>؟'],
        [['Temporary files of applications', 'الملفات المؤقتة للتطبيقات'], ['Recovering orphan or misplaced files after errors', 'استرجاع الملفات اليتيمة أو الضائعة بسبب الأخطاء'], ['Keeping deleted files until they are erased', 'حفظ الملفات المحذوفة حتى تُمسح نهائيًا'], ['Backing up important system files', 'نسخ ملفات النظام المهمة احتياطيًا']], 1,
        ['mkfs.ext* creates it; fsck puts there the pieces of files it finds without a name (orphan inodes) after a crash.', 'ينشئه mkfs.ext*؛ ويضع فيه fsck أجزاء الملفات التي يجدها بلا اسم (inodes يتيمة) بعد عطل.']),
      Q('mcq', ['(1.5) Correct sequence to create <b>primary partition number 2</b>, 1 GB, FAT32?', '(1.5) التسلسل الصحيح لإنشاء <b>قسم أساسي رقم 2</b> بحجم 1 GB ونوع FAT32؟'],
        ['fdisk /dev/sdX, n, p, 2, Enter, +1G, t, c, w', 'fdisk /dev/sdX, n, 2, Enter, +1G, t, 2, c, w', 'fdisk /dev/sdX, p, 2, Enter, +1G, t, c, w', 'fdisk /dev/sdX, n, p, 1, Enter, +1G, t, 2, c, w'], 0,
        ['Expected answer: (a). n = new, p = primary, 2 = number, Enter = first sector, +1G = size, t = type, c = W95 FAT32 (LBA), w = write. (b) forgets p, (c) forgets n, (d) creates partition 1. ⚠️ Real fdisk detail: when the disk already has several partitions, t first asks “Partition number (default = last one)”, so you type 2 (or Enter) <b>before</b> c — see the box below.', 'الإجابة المنتظرة: (a). n = جديد، p = أساسي، 2 = الرقم، Enter = أول قطاع، +1G = الحجم، t = النوع، c = W95 FAT32 (LBA)، w = حفظ. (b) نسي p، و(c) نسي n، و(d) ينشئ القسم 1. ⚠️ تفصيل في fdisk الحقيقي: إذا كان في القرص عدة أقسام يسأل t أولًا «Partition number (الافتراضي = الأخير)»، فتكتب 2 (أو Enter) <b>قبل</b> c — انظر الإطار أدناه.']),
      Q('mcq', ['(1.5) How do you create an <b>extended partition number 3</b> that takes the rest of the disk?', '(1.5) كيف تنشئ <b>قسمًا ممتدًا رقم 3</b> يأخذ باقي القرص؟'],
        ['fdisk /dev/sdX, n, e, +1G, t, 3, w', 'fdisk /dev/sdX, n, e, 3, Enter, Enter, w', 'fdisk /dev/sdX, n, p, 3, Enter, t, 3, w', 'fdisk /dev/sdX, n, e, +1G, Enter, t, 3, 5, w'], 1,
        ['n, e (extended), 3 (number), Enter (default first sector), Enter (default last sector = all the rest), w. An extended partition is a container: you do not use t on it.', 'n، e (ممتد)، 3 (الرقم)، Enter (أول قطاع افتراضي)، Enter (آخر قطاع افتراضي = كل الباقي)، w. القسم الممتد حاوية: لا نستعمل t عليه.']),
      Q('mcq', ['(1.5) Create <b>two logical partitions of equal size</b>, one ext2 and one exFAT?', '(1.5) إنشاء <b>قسمين منطقيين متساويين</b>، أحدهما ext2 والآخر exFAT؟'],
        ['n, l, Enter, +7.5G, t, 5, 83, n, l, Enter, +7.5G, t, 6, 8, w', 'n, Enter, +7.5G, t, 5, 83, n, Enter, +7.5G, t, 6, 7, w', 'n, Enter, +7.5G, t, 5, 83, n, Enter, +7.5G, t, 6, f, w', 'n, +7.5G, t, 5, 83, n, +7.5G, t, 6, 7, w'], 1,
        ['(b). When all free space is inside the extended partition, fdisk says “Adding logical partition 5” <b>without asking</b> p/l, so “l” would be wrong. Enter = first sector, +7.5G = size. 83 = Linux (for ext2), 7 = HPFS/NTFS/<b>exFAT</b>. (a) uses 8 (wrong type), (c) uses f (= extended container), (d) forgets Enter for the first sector. Remember: t only sets the type label; you still run mkfs.ext2 and mkfs.exfat after.', '(b). عندما تكون كل المساحة الحرة داخل القسم الممتد، يقول fdisk «Adding logical partition 5» <b>دون أن يسأل</b> p/l، فيكون «l» خطأً. Enter = أول قطاع، +7.5G = الحجم. 83 = Linux (لـ ext2)، 7 = HPFS/NTFS/<b>exFAT</b>. (a) يستعمل 8 (نوع خاطئ)، و(c) يستعمل f (= حاوية ممتدة)، و(d) نسي Enter لأول قطاع. تذكّر: t يضع تسمية النوع فقط؛ وما زال عليك تشغيل mkfs.ext2 وmkfs.exfat بعدها.'])
    ),
    NOTE('warn', `<b>Checked with real fdisk</b> (util-linux, on a 16 GB disk <b>image file</b> in a VM — never on a real disk). With partition 1 already present, sequence (a) of question 4 gives: <code>t</code> → <code>Partition number (1,2, default 2):</code> → typing <code>c</code> → <code>Value out of range.</code> So on a real machine type <code>t</code>, <code>2</code> (or Enter), <code>c</code>. If partition 2 is the <b>only</b> partition, fdisk selects it automatically and (a) works as written. In the exam, answer (a): it is the expected answer. Sequences (b) of Q5 and Q6 worked exactly as written.`,
      `<b>تحققنا بـ fdisk حقيقي</b> (util-linux، على <b>ملف صورة قرص</b> بحجم 16 GB داخل آلة افتراضية — وليس على قرص حقيقي أبدًا). مع وجود القسم 1 مسبقًا، يعطي التسلسل (a) في السؤال 4: <code>t</code> ← <code>Partition number (1,2, default 2):</code> ← كتابة <code>c</code> ← <code>Value out of range.</code> لذلك على جهاز حقيقي اكتب <code>t</code> ثم <code>2</code> (أو Enter) ثم <code>c</code>. إذا كان القسم 2 هو القسم <b>الوحيد</b> يختاره fdisk تلقائيًا ويعمل (a) كما هو مكتوب. في الامتحان أجب بـ (a): فهي الإجابة المنتظرة. أما التسلسلان (b) في السؤالين 5 و6 فقد اشتغلا تمامًا كما هما مكتوبان.`),
    OUT(String.raw`Command (m for help): t
Partition number (1,2, default 2): c
Value out of range.
Partition number (1,2, default 2): 2
Hex code or alias (type L to list all): c
Changed type of partition 'Linux' to 'W95 FAT32 (LBA)'.`, ['Real fdisk: t asks for the partition number first', 'fdisk الحقيقي: t يسأل عن رقم القسم أولًا']),
    TABLE([['fdisk type code', 'رمز النوع في fdisk'], ['Meaning', 'المعنى'], ['Then format with', 'ثم التهيئة بـ']],
      ['<code>83</code>', 'Linux', '<code>mkfs.ext2</code> / <code>mkfs.ext3</code> / <code>mkfs.ext4</code>'],
      ['<code>b</code> / <code>c</code>', 'W95 FAT32 / W95 FAT32 (LBA)', '<code>mkfs.vfat</code> (<code>mkfs -t vfat</code>)'],
      ['<code>7</code>', 'HPFS/NTFS/exFAT', '<code>mkfs.exfat</code> or <code>mkfs.ntfs</code>'],
      ['<code>5</code> / <code>f</code>', ['Extended (container, no filesystem)', 'ممتد (حاوية، بدون نظام ملفات)'], ['nothing', 'لا شيء']],
      ['<code>82</code>', 'Linux swap', '<code>mkswap</code>']),

    H('Extra training — “Sujet B” style (made for practice, not a real exam)', 'تدريب إضافي — بأسلوب «الموضوع B» (مُعدّ للتدريب، ليس امتحانًا حقيقيًا)'),
    P(`Same skills, different wording. Try on paper first, then reveal.`, `نفس المهارات بصياغة مختلفة. حاول على الورق أولًا ثم اكشف الإجابة.`),
    REVEAL(['Open <code>log.txt</code> to <b>add at the end</b>; create it with permissions <b>600</b> if needed.', 'افتح <code>log.txt</code> <b>للإضافة في النهاية</b>؛ وأنشئه بالصلاحيات <b>600</b> عند الحاجة.'],
      ['O_APPEND instead of O_TRUNC; 0600 = S_IRUSR | S_IWUSR.', 'O_APPEND بدل O_TRUNC؛ و0600 = S_IRUSR | S_IWUSR.'],
      String.raw`int fd = open("log.txt", O_WRONLY | O_CREAT | O_APPEND, S_IRUSR | S_IWUSR);
if (fd == -1) { perror("log.txt"); exit(EXIT_FAILURE); }`),
    REVEAL(['Add an option <code>-n name</code> that takes a value and prints “Bonjour name”.', 'أضف خيارًا <code>-n name</code> يأخذ قيمة ويطبع «Bonjour name».'],
      ['A colon after the letter means “takes a value”; the value is in <code>optarg</code>.', 'النقطتان بعد الحرف تعنيان «يأخذ قيمة»؛ والقيمة تكون في <code>optarg</code>.'],
      String.raw`while ((opt = getopt(argc, argv, "abcdn:")) != -1)
    switch (opt) {
    case 'n': printf("Bonjour %s\n", optarg); break;
    /* ... other cases ... */
    }`),
    REVEAL(['Write <code>int COUNT_REGULAR(char *dir)</code> that returns the number of regular files in a directory.', 'اكتب <code>int COUNT_REGULAR(char *dir)</code> التي تُرجع عدد الملفات العادية في مجلد.'],
      ['readdir gives names only: build the path "dir/name" and call stat() on it (d_type may be DT_UNKNOWN on some filesystems).', 'readdir تعطي الأسماء فقط: كوّن المسار "dir/name" واستدعِ stat() عليه (قد يكون d_type مساويًا لـ DT_UNKNOWN في بعض أنظمة الملفات).'],
      String.raw`int COUNT_REGULAR(char *dir)
{
    DIR *d = opendir(dir);
    struct dirent *e;
    struct stat sb;
    char path[4096];
    int count = 0;
    if (d == NULL) { perror(dir); return -1; }
    while ((e = readdir(d)) != NULL) {
        snprintf(path, sizeof path, "%s/%s", dir, e->d_name);
        if (stat(path, &sb) == 0 && S_ISREG(sb.st_mode))
            count++;
    }
    closedir(d);
    return count;
}`),
    REVEAL(['Print the permissions of a file in symbolic form for user, group <b>and</b> others (e.g. <code>rw-r--r--</code>).', 'اطبع صلاحيات ملف بالشكل الرمزي للمالك والمجموعة <b>والآخرين</b> (مثل <code>rw-r--r--</code>).'],
      ['Nine tests with the S_I* masks, in the order r w x for USR, GRP, OTH.', 'تسعة اختبارات بأقنعة S_I*، بالترتيب r w x لـ USR ثم GRP ثم OTH.'],
      String.raw`mode_t m = sb.st_mode;
printf("%c%c%c%c%c%c%c%c%c\n",
    m & S_IRUSR ? 'r' : '-', m & S_IWUSR ? 'w' : '-', m & S_IXUSR ? 'x' : '-',
    m & S_IRGRP ? 'r' : '-', m & S_IWGRP ? 'w' : '-', m & S_IXGRP ? 'x' : '-',
    m & S_IROTH ? 'r' : '-', m & S_IWOTH ? 'w' : '-', m & S_IXOTH ? 'x' : '-');`),
    QUIZ(['Sujet B style — MCQ', 'بأسلوب الموضوع B — اختيار من متعدد'],
      Q('mcq', ['Which command shows the <b>label</b> and the <b>journal size</b> of an ext3 partition?', 'أي أمر يعرض <b>التسمية</b> و<b>حجم السجل (journal)</b> لقسم ext3؟'], ['fdisk -l', 'dumpe2fs', 'mount', 'mkfs'], 1,
        ['dumpe2fs prints the superblock: “Filesystem volume name”, “Total journal size”…', 'يطبع dumpe2fs الكتلة الفائقة: «Filesystem volume name» و«Total journal size»…']),
      Q('mcq', ['<code>umount /media/usb</code> says “target is busy”. Why?', '<code>umount /media/usb</code> يقول «target is busy». لماذا؟'],
        [['The key is full', 'المفتاح ممتلئ'], ['A shell or program is still using a file or folder inside it', 'shell أو برنامج ما زال يستعمل ملفًا أو مجلدًا داخله'], ['You are not root', 'لست root'], ['The filesystem is vfat', 'نظام الملفات vfat']], 1,
        ['Typically your terminal is cd-ed inside /media/usb. cd elsewhere, then unmount.', 'غالبًا تكون طرفيتك داخل /media/usb (بعد cd). انتقل إلى مكان آخر ثم فكّ التركيب.']),
      Q('mcq', ['How many <b>primary</b> partitions can an MBR disk have, at most?', 'كم قسمًا <b>أساسيًا</b> على الأكثر يمكن أن يحتوي قرص MBR؟'], ['2', '4', '8', ['Unlimited', 'غير محدود']], 1,
        ['4 entries in the MBR table; to get more, one of them becomes an extended partition containing logical partitions (5, 6, …).', '4 مداخل في جدول MBR؛ وللحصول على أكثر يصبح أحدها قسمًا ممتدًا يحتوي أقسامًا منطقية (5، 6، …).']),
      TF(['<code>mkfs.ext3 -L Ahmed /dev/DEVICE1</code> gives the label “Ahmed” to the partition.', '<code>mkfs.ext3 -L Ahmed /dev/DEVICE1</code> يعطي التسمية «Ahmed» للقسم.'], true,
        ['True: -L sets the volume label (check it with dumpe2fs or lsblk -f). /dev/DEVICE1 is a placeholder: always find the real name with lsblk.', 'صحيح: ‎-L يضع تسمية الوحدة (تحقق منها بـ dumpe2fs أو lsblk -f). ‏/dev/DEVICE1 مجرد مثال: اعثر دائمًا على الاسم الحقيقي بـ lsblk.'])
    )
  ]
});

/* ============================ WHERE TO TEST ============================ */
LESSONS.push({
  id: 'testing', icon: '🧪',
  title: ['Where and How to Test My Programs', 'أين وكيف أجرّب برامجي؟'],
  short: ['Where to test', 'أين أجرّب؟'],
  lead: ['The tools to write and run your code — for this website (HTML/CSS/JS) and for your C programs (Linux).',
         'الأدوات لكتابة شيفرتك وتشغيلها — لهذا الموقع (HTML/CSS/JS) ولبرامج C الخاصة بك (Linux).'],
  blocks: [
    H('A. HTML, CSS and JavaScript', 'أ. HTML و CSS و JavaScript'),
    CARDS(
      { i: '🧑‍💻', t: ['Visual Studio Code', 'Visual Studio Code'], d: ['Free editor. Open the folder with index.html, style.css, script.js. Install the “Live Server” extension and click “Go Live” to auto-refresh.', 'محرر مجاني. افتح المجلد الذي يحتوي index.html وstyle.css وscript.js. ثبّت إضافة «Live Server» واضغط «Go Live» للتحديث التلقائي.'] },
      { i: '✏️', t: ['CodePen', 'CodePen'], d: ['codepen.io: three panels (HTML, CSS, JS) and a live preview, nothing to install.', 'codepen.io: ثلاث لوحات (HTML وCSS وJS) مع معاينة مباشرة، بدون تثبيت أي شيء.'] },
      { i: '☁️', t: ['Replit / StackBlitz / JSFiddle', 'Replit / StackBlitz / JSFiddle'], d: ['Online editors that host small web projects in the browser.', 'محررات على الإنترنت تستضيف مشاريع ويب صغيرة داخل المتصفح.'] },
      { i: '📂', t: ['Simply open the file', 'افتح الملف ببساطة'], d: ['Double-click index.html: this website works offline in any modern browser.', 'انقر مرتين على index.html: هذا الموقع يعمل بدون إنترنت في أي متصفح حديث.'] }
    ),

    H('B. C programs and Linux system calls', 'ب. برامج C واستدعاءات نظام Linux'),
    TABLE([['Option', 'الخيار'], ['Good for', 'مناسب لـ'], ['How', 'الطريقة']],
      [['Ubuntu installed on the PC', 'Ubuntu مثبّت على الحاسوب'], ['TP1, TP2 (TP3 only with a spare/virtual disk)', 'TP1 و TP2 (و TP3 فقط مع قرص احتياطي/افتراضي)'], ['Dual boot or the university lab machines.', 'إقلاع مزدوج أو أجهزة مخبر الجامعة.']],
      [['Ubuntu virtual machine', 'آلة Ubuntu افتراضية'], ['<b>All TPs</b>, safest for TP3', '<b>كل الأعمال التطبيقية</b>، الأكثر أمانًا لـ TP3'], ['VirtualBox + Ubuntu ISO; add a 2nd virtual disk for TP3.', 'VirtualBox + ملف Ubuntu ISO؛ أضف قرصًا افتراضيًا ثانيًا لـ TP3.']],
      [['WSL (Windows Subsystem for Linux)', 'WSL (نظام Linux الفرعي لـ Windows)'], ['TP1 and TP2', 'TP1 و TP2'], ['In PowerShell (admin): <code>wsl --install</code>, restart, open “Ubuntu”.', 'في PowerShell (كمسؤول): <code>wsl --install</code>، أعد التشغيل، ثم افتح «Ubuntu».']],
      [['VS Code connected to Linux', 'VS Code متصل بـ Linux'], ['Comfortable editing', 'تحرير مريح'], ['Extension “WSL” (or “Remote - SSH” for a VM): the editor runs on Windows, gcc runs in Linux.', 'إضافة «WSL» (أو «Remote - SSH» للآلة الافتراضية): المحرر يعمل على Windows و gcc يعمل في Linux.']],
      [['Online C compiler', 'مترجم C على الإنترنت'], ['TP1 only', 'TP1 فقط'], ['OnlineGDB, Programiz, Compiler Explorer… Fine for printf/argc; not for real files, USB or root.', 'OnlineGDB وProgramiz وCompiler Explorer… جيد لـ printf/argc؛ وغير مناسب للملفات الحقيقية أو USB أو root.']]),
    CODE(String.raw`# in Ubuntu or WSL: install the compiler and tools once
sudo apt update
sudo apt install build-essential gdb manpages-dev

# from WSL, your Windows files are under /mnt/c, e.g.:
cd /mnt/c/Users/<your-name>/Desktop`, 'bash', ['Setup (once)', 'التحضير (مرة واحدة)']),
    NOTE('info', `<b>Why can't a browser run open(), read(), stat(), opendir(), mount or fdisk?</b> A web page runs inside a sandbox: for your safety it cannot touch your disk, list your folders, or run Linux programs. System calls need a real Linux kernel. That is why the terminals on this site are <b>simulations written in JavaScript</b>: great for learning, but always confirm with a real Linux.`,
      `<b>لماذا لا يستطيع المتصفح تنفيذ open() و read() و stat() و opendir() و mount و fdisk؟</b> صفحة الويب تعمل داخل بيئة معزولة (sandbox): لحمايتك لا يمكنها لمس قرصك أو عرض مجلداتك أو تشغيل برامج Linux. استدعاءات النظام تحتاج إلى نواة Linux حقيقية. لهذا فإن الطرفيات في هذا الموقع <b>محاكاة مكتوبة بـ JavaScript</b>: ممتازة للتعلم، لكن تأكد دائمًا بـ Linux حقيقي.`),
    NOTE('tip', `Simple C programs (TP1: printf, argc/argv, loops) also work in online compilers. Programs that use Linux files and directories (TP2) need Linux or WSL. Disk commands (TP3) need a virtual machine.`,
      `برامج C البسيطة (TP1: printf، argc/argv، الحلقات) تعمل أيضًا في المترجمات على الإنترنت. البرامج التي تستعمل ملفات ومجلدات Linux (TP2) تحتاج Linux أو WSL. أما أوامر الأقراص (TP3) فتحتاج آلة افتراضية.`),

    H('C. The complete workflow', 'ج. سير العمل الكامل'),
    OL(['Create a file, for example <code>hello.c</code> (VS Code, gedit, or <code>nano hello.c</code>).', 'أنشئ ملفًا، مثل <code>hello.c</code> (بـ VS Code أو gedit أو <code>nano hello.c</code>).'],
       ['Open a Linux terminal (Ubuntu, WSL, or the VM).', 'افتح طرفية Linux (Ubuntu أو WSL أو الآلة الافتراضية).'],
       ['Go to the folder: <code>cd ~/TP1</code> — check with <code>pwd</code> and <code>ls</code>.', 'انتقل إلى المجلد: <code>cd ~/TP1</code> — وتحقق بـ <code>pwd</code> و<code>ls</code>.'],
       ['Compile with gcc and read every warning.', 'ترجم بـ gcc واقرأ كل تحذير.'],
       ['Run the executable.', 'شغّل الملف التنفيذي.'],
       ['Test with 0, 1 and several arguments, and with wrong input (missing file…).', 'اختبر بـ 0 و 1 وعدة معاملات، وبمدخلات خاطئة (ملف غير موجود…).'],
       ['Check the output and the exit status (<code>echo $?</code>).', 'تحقق من المخرجات وحالة الخروج (<code>echo $?</code>).']),
    CODE(String.raw`gcc -Wall -Wextra -std=c11 hello.c -o hello
./hello
./hello Ahmed
./hello Ahmed Sara`, 'bash', ['Example', 'مثال']),
    TABLE([['Part', 'الجزء'], ['Meaning', 'المعنى']],
      ['<code>gcc</code>', ['The C compiler.', 'مترجم C.']],
      ['<code>-Wall</code>', ['Enable the most useful warnings (“all” common ones).', 'تفعيل أهم التحذيرات (الشائعة «كلها»).']],
      ['<code>-Wextra</code>', ['Even more warnings (unused parameters, signed/unsigned comparisons…).', 'تحذيرات إضافية (معاملات غير مستعملة، مقارنة signed/unsigned…).']],
      ['<code>-std=c11</code>', ['Use the C11 standard strictly. For TP2 programs prefer <code>-std=gnu11</code> (or no -std), otherwise POSIX names like getopt may be hidden.', 'استعمال معيار C11 بصرامة. لبرامج TP2 فضّل <code>-std=gnu11</code> (أو بدون -std)، وإلا قد تُخفى أسماء POSIX مثل getopt.']],
      ['<code>hello.c</code>', ['The source file.', 'الملف المصدري.']],
      ['<code>-o hello</code>', ['Name of the executable.', 'اسم الملف التنفيذي.']],
      ['<code>./hello</code>', ['Run it with no argument → “Bonjour Inconnu!”.', 'تشغيله بدون معامل ← «Bonjour Inconnu!».']],
      ['<code>./hello Ahmed</code>', ['argc = 2, argv[1] = "Ahmed".', 'argc = 2، argv[1] = "Ahmed".']],
      ['<code>./hello Ahmed Sara</code>', ['argc = 3: test the list version.', 'argc = 3: لاختبار نسخة القائمة.']]),

    H('D. Practice terminal (all TP1 + TP2 programs)', 'د. طرفية التدريب (كل برامج TP1 و TP2)'),
    P(`Your home folder contains <code>TP1</code> and <code>TP2</code> with all the source files. Type <code>help</code> to see what is supported.`,
      `مجلدك الشخصي يحتوي <code>TP1</code> و<code>TP2</code> مع كل الملفات المصدرية. اكتب <code>help</code> لترى ما هو مدعوم.`),
    WIDGET('progsim', { cwd: '/home/student', chips: ['help', 'ls', 'cd TP2', 'ls -l', 'gcc cat.c -o cat', './cat notes.txt', 'echo "Salam" > hi.txt', './cat hi.txt', 'chmod 000 hi.txt', './cat hi.txt', 'pwd'] }),
    NOTE('info', `For TP3 commands (mount, mkfs, fdisk…), use the virtual USB simulator in the TP3 lesson.`,
      `لأوامر TP3 (mount، mkfs، fdisk…) استعمل محاكي مفتاح USB الافتراضي في درس TP3.`)
  ]
});

/* ============================ TECHNICAL CORRECTIONS ============================ */
LESSONS.push({
  id: 'fixes', icon: '🩺',
  title: ['Technical Corrections', 'تصحيحات تقنية'],
  short: ['Technical corrections', 'تصحيحات تقنية'],
  lead: ['Problems found in the TP statements and in your code, explained one by one with the fix.',
         'مشاكل وُجدت في نصوص الـ TP وفي شيفرتك، مشروحة واحدة تلو الأخرى مع الحل.'],
  blocks: [
    H('Checklist', 'قائمة التحقق'),
    DET('1. main must return int', '1. يجب أن تُرجع main قيمة int',
      P('<code>void main(void)</code> is not standard. Use <code>int main(void)</code> or <code>int main(int argc, char *argv[])</code> and <code>return 0;</code>.', '<code>void main(void)</code> ليست قياسية. استعمل <code>int main(void)</code> أو <code>int main(int argc, char *argv[])</code> مع <code>return 0;</code>.')),
    DET('2. Check argc before argv[1]', '2. تحقق من argc قبل argv[1]',
      P('attributsInode.c and ls.c call <code>stat(argv[1], …)</code> without testing argc. With no argument, argv[1] is NULL.', 'البرنامجان attributsInode.c و ls.c يستدعيان <code>stat(argv[1], …)</code> دون اختبار argc. بدون معامل تكون argv[1] مساوية لـ NULL.'),
      CODE('if (argc != 2) {\n    fprintf(stderr, "Usage: %s <file>\\n", argv[0]);\n    return EXIT_FAILURE;\n}')),
    DET('3. Check every system call', '3. تحقق من كل استدعاء نظام',
      P('open(), read(), write(), close(), stat() return -1 on error, opendir() returns NULL. Test it and print the reason with <code>perror()</code> instead of guessing (“n\'existe pas” can also be “Permission denied”). In your cp.c the destination open() was not checked.', 'تُرجع open() و read() و write() و close() و stat() القيمة -1 عند الخطأ، وتُرجع opendir() القيمة NULL. اختبر ذلك واطبع السبب بـ <code>perror()</code> بدل التخمين (فقد تكون «n\'existe pas» في الحقيقة «Permission denied»). في cp.c الخاص بك لم يُتحقق من open() الخاص بالوجهة.')),
    DET('4. read loop: > 0, not != 0', '4. حلقة القراءة: > 0 وليس != 0',
      CODE(SRC.readLoop), P('With != 0, a read error (-1) creates an infinite loop.', 'مع != 0 يتسبب خطأ القراءة (-1) في حلقة لا نهائية.')),
    DET('5. Partial writes', '5. الكتابة الجزئية',
      P('write() can write fewer bytes than asked. Loop until all bytes are written:', 'قد تكتب write() بايتات أقل من المطلوب. كرّر حتى تُكتب كل البايتات:'), CODE(SRC.writeAll)),
    DET('6. Close what you open', '6. أغلق ما تفتحه',
      P('creat.c never closes fd. Every open() needs a close(), also on error paths (cp.c must close src if dst fails).', 'creat.c لا يغلق fd أبدًا. كل open() تحتاج close()، حتى في مسارات الخطأ (يجب أن يغلق cp.c المصدر إذا فشل فتح الوجهة).')),
    DET('7. umask filters mode', '7. الـ umask يصفّي mode',
      P('The permissions in open() are not final: final = mode &amp; ~umask. 0766 with umask 0022 → 0744.', 'الصلاحيات في open() ليست نهائية: النهائية = mode &amp; ~umask. القيمة 0766 مع umask 0022 ← 0744.')),
    DET('8. O_EXCL goes with O_CREAT', '8. O_EXCL تُستعمل مع O_CREAT',
      P('O_EXCL alone has no defined meaning for regular files. <code>O_CREAT | O_EXCL</code> = “create, fail if it exists”.', 'O_EXCL وحدها ليس لها معنى محدد مع الملفات العادية. <code>O_CREAT | O_EXCL</code> = «أنشئ، وافشل إذا كان موجودًا».')),
    DET('9. O_EXEC ≠ O_EXCL ≠ X_OK', '9. O_EXEC ≠ O_EXCL ≠ X_OK',
      P('The TP table writes O_EXEC; the notes write O_EXCL (exclusive creation), most likely the intended flag. O_EXEC (open for execute only) is defined by POSIX but not available on Linux/glibc. X_OK is a flag of access() that tests the execute permission.', 'جدول الـ TP يكتب O_EXEC؛ والملخص يكتب O_EXCL (الإنشاء الحصري)، وهي على الأرجح الراية المقصودة. أما O_EXEC (الفتح للتنفيذ فقط) فمعرّفة في POSIX لكنها غير متوفرة في Linux/glibc. و X_OK راية خاصة بـ access() تختبر صلاحية التنفيذ.')),
    DET('10. Typos in flag names', '10. أخطاء الكتابة في أسماء الرايات',
      P('Write exactly <code>O_RDONLY</code> (letter O, then RDONLY). <code>0_RDONLY</code> (digit zero), <code>O_RDONL</code> or <code>O_READONLY</code> do not exist → “undeclared” compile error.', 'اكتب بالضبط <code>O_RDONLY</code> (الحرف O ثم RDONLY). أما <code>0_RDONLY</code> (الرقم صفر) أو <code>O_RDONL</code> أو <code>O_READONLY</code> فغير موجودة ← خطأ ترجمة «undeclared».')),
    DET('11. cp argument order', '11. ترتيب معاملات cp',
      P('Your cp.c used <code>cp [dest] [src]</code>. The universal convention is <code>cp SOURCE DESTINATION</code>; reversing it risks overwriting the file you wanted to copy. See the corrected cp.c in TP2 Part II.', 'استعمل cp.c الخاص بك الترتيب <code>cp [dest] [src]</code>. العرف العالمي هو <code>cp SOURCE DESTINATION</code>؛ وعكسه يعرّضك لخطر الكتابة فوق الملف الذي أردت نسخه. انظر cp.c المصحّح في TP2 ج2.')),
    DET('12. getpwuid() / getgrgid() can return NULL', '12. قد تُرجع getpwuid() / getgrgid() القيمة NULL',
      CODE('struct passwd *pw = getpwuid(sb.st_uid);\nif (pw) printf("%s ", pw->pw_name);\nelse    printf("%u ", (unsigned) sb.st_uid);')),
    DET('13. Wrong letter in attributsInode', '13. حرف خاطئ في attributsInode',
      P('Your copy prints <code>\'w\'</code> for S_IXUSR. The execute bit must print <code>\'x\'</code>.', 'نسختك تطبع <code>\'w\'</code> مع S_IXUSR. بت التنفيذ يجب أن يطبع <code>\'x\'</code>.')),
    DET('14. exit(-1) becomes 255', '14. exit(-1) تصبح 255',
      P('Exit statuses are 0–255, so -1 is seen as 255. Use EXIT_FAILURE (1) for clarity.', 'حالات الخروج من 0 إلى 255، لذا تُرى -1 على أنها 255. استعمل EXIT_FAILURE (1) للوضوح.')),
    DET('15. printf + write order', '15. ترتيب printf + write',
      P('printf is buffered, write is not: when redirected to a file the order can change. Use <code>fflush(stdout)</code> before write().', 'printf تستعمل ذاكرة مؤقتة و write لا تستعملها: عند التوجيه إلى ملف قد يتغير الترتيب. استعمل <code>fflush(stdout)</code> قبل write().')),
    DET('16. listdir: do not write into argv', '16. listdir: لا تكتب داخل argv',
      P('<code>argc++; argv[optind] = ".";</code> overwrites the NULL end marker of argv. Use <code>const char *path = (optind &lt; argc) ? argv[optind] : ".";</code>. Also add a <code>default:</code> case for unknown options.', '<code>argc++; argv[optind] = ".";</code> يكتب فوق علامة النهاية NULL في argv. استعمل <code>const char *path = (optind &lt; argc) ? argv[optind] : ".";</code>. وأضف أيضًا الحالة <code>default:</code> للخيارات غير المعروفة.')),
    DET('17. Portable printf formats', '17. صيغ printf القابلة للنقل',
      P('st_size is off_t and st_nlink is nlink_t: their sizes vary. Cast: <code>printf("%lld", (long long) sb.st_size)</code>.', 'st_size من النوع off_t و st_nlink من النوع nlink_t: يختلف حجمهما. حوّلهما: <code>printf("%lld", (long long) sb.st_size)</code>.')),
    DET('18. taille counts bytes', '18. taille يعدّ البايتات',
      P('read() byte by byte counts bytes, including newlines; accented and Arabic letters take 2 bytes in UTF-8.', 'القراءة بايتًا بايتًا تعدّ البايتات، بما فيها الأسطر الجديدة؛ والحروف المُشكّلة والعربية تأخذ 2 بايت في UTF-8.')),
    DET('19. tp1.sh runs ./tp', '19. الملف tp1.sh يشغّل ./tp',
      P('After <code>gcc hello.c -o hello</code> the program is <code>./hello</code>, not <code>./tp</code>. Also, hello.c must be created inside TP1 before compiling.', 'بعد <code>gcc hello.c -o hello</code> يكون البرنامج <code>./hello</code> وليس <code>./tp</code>. ويجب أيضًا إنشاء hello.c داخل TP1 قبل الترجمة.')),
    DET('20. -std=c11 hides POSIX names', '20. -std=c11 يُخفي أسماء POSIX',
      P('With strict C11, getopt, lstat or DT_DIR may be undeclared. Compile with -std=gnu11 (or no -std), or add <code>#define _DEFAULT_SOURCE</code> before the includes.', 'مع C11 الصارم قد تكون getopt أو lstat أو DT_DIR غير معرّفة. ترجم بـ -std=gnu11 (أو بدون -std)، أو أضف <code>#define _DEFAULT_SOURCE</code> قبل التضمينات.'))
  ]
});

/* ============================ GLOSSARY ============================ */
LESSONS.push({
  id: 'glossary', icon: '📖',
  title: ['Glossary', 'المسرد'],
  short: ['Glossary', 'المسرد'],
  lead: ['Important technical terms, explained simply.', 'أهم المصطلحات التقنية مشروحة ببساطة.'],
  blocks: [WIDGET('glossary')]
});

/* ---------------------------------------------------------------------
   4. GLOSSARY  [term, en, ar]
   --------------------------------------------------------------------- */
const GLOSSARY = [
  ['argc', 'Number of command-line words, including the program name.', 'عدد كلمات سطر الأوامر بما فيها اسم البرنامج.'],
  ['argv', 'Array of the command-line words (strings). argv[0] = program name.', 'مصفوفة كلمات سطر الأوامر (سلاسل). argv[0] = اسم البرنامج.'],
  ['bash / shell', 'The program that reads your commands in the terminal and runs them.', 'البرنامج الذي يقرأ أوامرك في الطرفية وينفّذها.'],
  ['Block device', 'A device read in blocks, like a disk or partition (/dev/sda1).', 'جهاز يُقرأ على شكل كتل، مثل قرص أو قسم (/dev/sda1).'],
  ['Buffer', 'A memory zone used to hold data temporarily (e.g. char buf[4096]).', 'منطقة في الذاكرة تحفظ البيانات مؤقتًا (مثل char buf[4096]).'],
  ['Compilation', 'Translation of source code into machine code by a compiler (gcc).', 'ترجمة الشيفرة المصدرية إلى لغة الآلة بواسطة مترجم (gcc).'],
  ['Device file', 'A special file in /dev that represents hardware (/dev/sdb).', 'ملف خاص في /dev يمثّل عتادًا (/dev/sdb).'],
  ['Directory', 'A special file listing names and their inode numbers.', 'ملف خاص يضم الأسماء وأرقام الـ inode الخاصة بها.'],
  ['dirent', 'Structure describing one directory entry: d_name, d_type, d_ino.', 'بنية تصف عنصرًا واحدًا من المجلد: d_name وd_type وd_ino.'],
  ['EOF', 'End Of File: read() returns 0.', 'نهاية الملف: تُرجع read() القيمة 0.'],
  ['errno', 'Global variable holding the code of the last error (ENOENT, EACCES…).', 'متغير عام يحفظ رمز آخر خطأ (ENOENT، EACCES…).'],
  ['Executable', 'A file containing machine code that can be run (./hello).', 'ملف يحتوي لغة الآلة ويمكن تشغيله (./hello).'],
  ['Exit status', 'Number returned by a program to the shell: 0 = success. See echo $?.', 'العدد الذي يُرجعه البرنامج إلى الـ shell: 0 = نجاح. انظر echo $?.'],
  ['ext2 / ext3', 'Linux filesystems; ext3 = ext2 + journal.', 'أنظمة ملفات Linux؛ ext3 = ext2 + سجل.'],
  ['Extended partition', 'An MBR container partition that holds logical partitions.', 'قسم حاوٍ في MBR يضم الأقسام المنطقية.'],
  ['FAT32 / VFAT', 'Microsoft filesystem, readable everywhere; mounted with -t vfat.', 'نظام ملفات من Microsoft يُقرأ في كل مكان؛ يُركَّب بـ -t vfat.'],
  ['fd (file descriptor)', 'Small integer identifying an open file in a process (0, 1, 2, 3…).', 'عدد صحيح صغير يحدد ملفًا مفتوحًا في عملية (0، 1، 2، 3…).'],
  ['fdisk', 'Interactive tool to create/delete partitions.', 'أداة تفاعلية لإنشاء/حذف الأقسام.'],
  ['Filesystem', 'The organisation of files and folders inside a partition.', 'طريقة تنظيم الملفات والمجلدات داخل القسم.'],
  ['Flag', 'An option bit combined with | (O_CREAT | O_TRUNC).', 'بت خيار يُجمع بـ | (O_CREAT | O_TRUNC).'],
  ['Formatting (mkfs)', 'Writing a new empty filesystem on a partition.', 'كتابة نظام ملفات جديد فارغ على قسم.'],
  ['gcc', 'The GNU C compiler.', 'مترجم C الخاص بـ GNU.'],
  ['getopt', 'Library function that parses options like -r -f.', 'دالة مكتبة تحلل الخيارات مثل -r -f.'],
  ['Hard link', 'An extra name for the same inode (counted in st_nlink).', 'اسم إضافي للـ inode نفسه (يُحسب في st_nlink).'],
  ['Inode', 'Record holding a file\'s metadata (type, rights, owner, size, dates, blocks) — not its name.', 'سجل يحفظ البيانات الوصفية للملف (النوع، الصلاحيات، المالك، الحجم، التواريخ، الكتل) — دون اسمه.'],
  ['Journal', 'Log where ext3 writes planned changes, for fast recovery after a crash.', 'سجل يكتب فيه ext3 التغييرات المخطط لها، للاسترجاع السريع بعد الانقطاع.'],
  ['Kernel', 'The core of the OS that controls hardware, memory, processes and files.', 'قلب نظام التشغيل الذي يتحكم في العتاد والذاكرة والعمليات والملفات.'],
  ['Label', 'Name given to a filesystem (mkfs -L / mkfs.vfat -n).', 'اسم يُعطى لنظام الملفات (mkfs -L / mkfs.vfat -n).'],
  ['Logical partition', 'A partition inside the extended partition, numbered from 5.', 'قسم داخل القسم الممتد، مرقّم ابتداءً من 5.'],
  ['MBR (dos)', 'Classic partition table: 4 primary partitions max.', 'جدول أقسام تقليدي: 4 أقسام أساسية كحد أقصى.'],
  ['Mount point', 'The folder where a filesystem is attached.', 'المجلد الذي يُربط به نظام الملفات.'],
  ['mount / umount', 'Attach / detach a filesystem to / from the directory tree.', 'ربط / فصل نظام ملفات بـ / عن شجرة المجلدات.'],
  ['mode_t', 'Type used for permission bits (S_IRUSR…).', 'نوع يُستعمل لبتات الصلاحيات (S_IRUSR…).'],
  ['Octal', 'Base-8 numbers used for permissions: 0644, 0755.', 'أعداد بالأساس 8 تُستعمل للصلاحيات: 0644، 0755.'],
  ['Partition', 'A slice of a disk (sdb1, sdb2…).', 'جزء من القرص (sdb1، sdb2…).'],
  ['PATH', 'List of folders where the shell searches commands.', 'قائمة المجلدات التي يبحث فيها الـ shell عن الأوامر.'],
  ['perror', 'Prints your message followed by the text of errno.', 'تطبع رسالتك متبوعة بنص errno.'],
  ['Primary partition', 'One of the (max 4) main entries of an MBR table.', 'أحد المدخلات الرئيسية (4 كحد أقصى) في جدول MBR.'],
  ['Process', 'A program being executed, with its own memory and fd table.', 'برنامج قيد التنفيذ، له ذاكرته وجدول واصفاته الخاص.'],
  ['root', 'The administrator account (all rights). sudo runs commands as root.', 'حساب المدير (كل الصلاحيات). sudo ينفّذ الأوامر كـ root.'],
  ['Signal', 'Asynchronous notification sent to a process (SIGINT, SIGTERM…).', 'إشعار غير متزامن يُرسل إلى عملية (SIGINT، SIGTERM…).'],
  ['stat', 'System call returning a file\'s attributes in struct stat.', 'استدعاء نظام يُرجع خصائص الملف في struct stat.'],
  ['stdin / stdout / stderr', 'Standard input (0), output (1) and error (2).', 'الإدخال (0) والإخراج (1) والخطأ (2) القياسية.'],
  ['Superblock', 'Header of a filesystem: size, block size, label, features.', 'رأس نظام الملفات: الحجم، حجم الكتلة، التسمية، الخصائص.'],
  ['System call', 'A request from a program to the kernel (open, read…).', 'طلب من برنامج إلى النواة (open، read…).'],
  ['Terminal', 'Text window where you type commands.', 'نافذة نصية تكتب فيها الأوامر.'],
  ['umask', 'Mask of permissions removed from new files: final = mode & ~umask.', 'قناع الصلاحيات المحذوفة من الملفات الجديدة: النهائية = mode & ~umask.'],
  ['UTF-8', 'Text encoding: 1 byte for ASCII, 2 for Arabic/accents, up to 4 bytes.', 'ترميز للنصوص: 1 بايت لـ ASCII، و 2 للعربية والحروف المشكّلة، وحتى 4 بايتات.']
];

/* ---------------------------------------------------------------------
   5. RENDERING ENGINE
   --------------------------------------------------------------------- */

/* Interface texts (buttons, labels…) */
const UI = {
  search: ['Search concepts, commands…  (press /)', 'ابحث عن مفهوم أو أمر…  (اضغط /)'],
  copy: ['Copy', 'نسخ'], copied: ['Copied!', 'تم النسخ!'],
  prev: ['Previous', 'السابق'], next: ['Next', 'التالي'],
  show: ['Show answer', 'إظهار الإجابة'], hide: ['Hide answer', 'إخفاء الإجابة'],
  correct: ['Correct!', 'إجابة صحيحة!'], wrong: ['Not quite.', 'ليست صحيحة.'], correctIs: ['Correct answer:', 'الإجابة الصحيحة:'],
  score: ['Score', 'النتيجة'], reset: ['Reset', 'إعادة'],
  noResults: ['No results. Try another word (e.g. open, umask, mount).', 'لا توجد نتائج. جرّب كلمة أخرى (مثل open أو umask أو mount).'],
  original: ['Original (TP)', 'الأصلي (TP)'], corrected: ['Corrected', 'المصحَّح'], changed: ['What changed and why', 'ما الذي تغيّر ولماذا'],
  progress: ['Progress', 'التقدم'], lessons: ['Lessons', 'الدروس'], lessonsDone: ['lessons opened', 'دروس تمت زيارتها'],
  langBtn: ['عربي', 'English'], dark: ['Dark mode', 'الوضع الليلي'], light: ['Light mode', 'الوضع النهاري'],
  onThisPage: ['On this page', 'في هذه الصفحة'],
  footer: ['SYS02 Lab · USTHB · L3 ACAD — a personal learning platform. Simulators are educational approximations: always confirm on a real Linux system.',
           'مختبر SYS02 · USTHB · L3 ACAD — منصة تعلّم شخصية. المحاكيات تقريبات تعليمية: تأكد دائمًا على نظام Linux حقيقي.'],
  kinds: { mcq: ['Multiple choice', 'اختيار من متعدد'], tf: ['True / False', 'صحيح / خطأ'], out: ['Predict the output', 'توقّع المخرجات'], err: ['Find the error', 'اكتشف الخطأ'] },
  notes: { info: ['Good to know', 'معلومة مفيدة'], tip: ['Tip', 'نصيحة'], warn: ['Attention', 'انتبه'], danger: ['Danger', 'خطر'] },
  ref: { purpose: ['Purpose', 'الغرض'], params: ['Parameters', 'المعاملات'], ret: ['Return value', 'القيمة المُرجَعة'], ex: ['Example', 'مثال'], mist: ['Common mistakes', 'أخطاء شائعة'], sys: ['system call', 'استدعاء نظام'], lib: ['library function', 'دالة مكتبة'], none: ['none', 'لا يوجد'] }
};

let LANG = 'en';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* L(): pick the text of the current language. [en, ar] -> string */
function L(x) {
  if (x == null) return '';
  if (Array.isArray(x)) return LANG === 'ar' ? (x[1] != null && x[1] !== '' ? x[1] : x[0]) : x[0];
  return String(x);
}
/* escape text before putting it inside HTML */
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* remove HTML tags (for search) */
function plain(s) {
  return String(s).replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: ignore */ } }
};

/* ----- 5.1 Syntax highlighting (simple, regex based) ----- */
const C_KEYWORDS = new Set('int char void return if else for while do switch case break continue default struct const static unsigned signed long short sizeof typedef enum extern volatile'.split(' '));
const C_TYPES = new Set('size_t ssize_t mode_t DIR FILE pid_t uid_t gid_t off_t time_t nlink_t'.split(' '));

function highlight(code, lang) {
  if (lang === 'c') {
    const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(^[ \t]*#[^\n]*)|\b(\d+)\b|\b([A-Za-z_]\w*)\b(\s*\()?/gm;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      if (m[1]) out += `<span class="tk-com">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-pre">${esc(m[3])}</span>`;
      else if (m[4]) out += `<span class="tk-num">${m[4]}</span>`;
      else if (m[5]) {
        const w = m[5], paren = m[6] || '';
        let cls = '';
        if (C_KEYWORDS.has(w)) cls = 'tk-kw';
        else if (C_TYPES.has(w)) cls = 'tk-type';
        else if (/^[A-Z][A-Z0-9_]{2,}$/.test(w)) cls = 'tk-const';
        else if (paren) cls = 'tk-fn';
        out += (cls ? `<span class="${cls}">${w}</span>` : w) + esc(paren);
      }
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  if (lang === 'bash') {
    return code.split('\n').map(line => {
      let comment = '';
      const ci = line.search(/(^|\s)#/);
      if (ci >= 0) { comment = line.slice(ci); line = line.slice(0, ci); }
      let html = esc(line)
        .replace(/^(\s*)((?:\$|#)\s)?(sudo\s+)?([\w./-]+)/, (all, sp, pr, su, cmd) =>
          `${sp}${pr ? `<span class="tk-prompt">${pr}</span>` : ''}${su ? `<span class="tk-kw">${su}</span>` : ''}<span class="tk-cmd">${cmd}</span>`)
        .replace(/(\s)(--?[A-Za-z][\w-]*)/g, '$1<span class="tk-opt">$2</span>')
        .replace(/(&quot;[^&]*?&quot;)/g, '<span class="tk-str">$1</span>');
      return html + (comment ? `<span class="tk-com">${esc(comment)}</span>` : '');
    }).join('\n');
  }
  return esc(code);
}

/* ----- 5.2 Block renderers ----- */
let headingCounter = 0;       // gives every heading a unique id (used by search)
let CODE_STORE = [];          // raw code for the copy buttons
let QUIZ_STORE = [];          // quiz data for the current page
let WIDGET_STORE = [];        // widget options for the current page
let QUIZ_ANSWERS = store.get('sys02-answers', {}); // remembered answers

function codeBlock(code, lang, title) {
  const id = CODE_STORE.push(code) - 1;
  const langName = { c: 'C', bash: 'bash', out: 'output', text: 'text' }[lang] || lang;
  return `<div class="code-block lang-${lang}">
    <div class="code-head"><span class="code-title">${esc(title || '')}</span><span class="code-lang">${langName}</span>
    <button class="copy-btn" data-copy="${id}">${L(UI.copy)}</button></div>
    <pre dir="ltr"><code>${highlight(code, lang)}</code></pre></div>`;
}

function renderBlocks(blocks, lid) { return blocks.map(b => renderBlock(b, lid)).join(''); }

function renderBlock(b, lid) {
  switch (b.t) {
    case 'h2': case 'h3': {
      headingCounter++;
      return `<${b.t} id="${lid}--h${headingCounter}">${L(b.txt)}</${b.t}>`;
    }
    case 'p': return `<p>${L(b.txt)}</p>`;
    case 'html': return L(b.txt);
    case 'ul': case 'ol': return `<${b.t}>${b.items.map(i => `<li>${L(i)}</li>`).join('')}</${b.t}>`;
    case 'code': return codeBlock(L(b.code), b.lang, L(b.title));
    case 'note': {
      const icon = { info: 'ℹ️', tip: '💡', warn: '⚠️', danger: '⛔' }[b.kind] || 'ℹ️';
      return `<div class="note ${b.kind}"><div class="note-title">${icon} ${L(UI.notes[b.kind])}</div><div>${L(b.txt)}</div></div>`;
    }
    case 'details':
      return `<details class="expand"><summary>${L(b.txt)}</summary><div class="details-body">${renderBlocks(b.blocks, lid)}</div></details>`;
    case 'table': {
      const head = `<tr>${b.head.map(c => `<th>${L(c)}</th>`).join('')}</tr>`;
      const rows = b.rows.map(r => `<tr>${r.map(c => `<td>${L(c)}</td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap"><table class="tbl"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
    }
    case 'cards':
      return `<div class="cards">${b.items.map(c => {
        const inner = `<div class="card-icon">${c.i}</div><h4>${L(c.t)}</h4><p>${L(c.d)}</p>`;
        return c.href ? `<a class="card" href="${c.href}">${inner}</a>` : `<div class="card">${inner}</div>`;
      }).join('')}</div>`;
    case 'flow':
      return `<div class="flow">${b.steps.map((s, i) =>
        (i ? '<span class="flow-arrow">→</span>' : '') +
        `<div class="flow-step"><b>${esc(L([s[0], s[1]]))}</b><small>${esc(L([s[2], s[3]]))}</small></div>`).join('')}</div>`;
    case 'stack':
      return `<div class="stack">${b.layers.map(l =>
        `<div class="stack-layer" style="background:${l[4]}"><span>${esc(L([l[0], l[1]]))}</span><small>${esc(L([l[2], l[3]]))}</small></div>`).join('')}</div>`;
    case 'quiz': return renderQuiz(b, lid);
    case 'reveal':
      return `<div class="reveal"><div class="reveal-q">💡 ${L(b.q)}</div>
        <button class="reveal-btn" data-reveal>${L(UI.show)}</button>
        <div class="reveal-a" hidden><p>${L(b.a)}</p>${b.code ? codeBlock(b.code, b.lang, '') : ''}</div></div>`;
    case 'compare': {
      const t = b.titles || [UI.original, UI.corrected];
      return `<div class="compare">
        <div class="compare-col before"><h5>✗ ${L(t[0])}</h5>${codeBlock(b.before, 'c', '')}</div>
        <div class="compare-col after"><h5>✓ ${L(t[1])}</h5>${codeBlock(b.after, 'c', '')}</div></div>
        <div class="changes"><b>${L(UI.changed)}</b><ul>${b.changes.map(c => `<li>${L(c)}</li>`).join('')}</ul></div>`;
    }
    case 'widget': {
      const id = WIDGET_STORE.push({ name: b.name, opts: b.opts, key: `${lid}-${WIDGET_STORE.length}` }) - 1;
      return `<div class="widget" data-widget="${id}"></div>`;
    }
    case 'ref': {
      const slug = b.name.replace(/\W/g, '');
      const params = b.params.length
        ? `<ul>${b.params.map(p => `<li><code>${esc(p[0])}</code>: ${esc(L([p[1], p[2]]))}</li>`).join('')}</ul>`
        : `<p>${L(UI.ref.none)}</p>`;
      return `<div class="ref" id="${lid}--r-${slug}">
        <div class="ref-head"><h3>${esc(b.name)}</h3><span class="ref-kind ${b.kind}">${L(UI.ref[b.kind])}</span><span class="ref-header" dir="ltr">${esc(b.header)}</span></div>
        <div class="ref-body">
          ${codeBlock(b.proto, 'c', '')}
          <h5>${L(UI.ref.purpose)}</h5><p>${L(b.purpose)}</p>
          <h5>${L(UI.ref.params)}</h5>${params}
          <h5>${L(UI.ref.ret)}</h5><p>${L(b.ret)}</p>
          <h5>${L(UI.ref.ex)}</h5>${codeBlock(b.example, 'c', '')}
          <h5>${L(UI.ref.mist)}</h5><ul>${b.mistakes.map(m => `<li>${L(m)}</li>`).join('')}</ul>
        </div></div>`;
    }
    default: return '';
  }
}

/* ----- 5.3 Quizzes ----- */
function renderQuiz(b, lid) {
  const qi = QUIZ_STORE.push({ block: b, lid }) - 1;
  const letters = 'ABCDEFG';
  const items = b.items.map((q, i) => `
    <div class="q" data-i="${i}">
      <div class="q-meta">${L(['Question', 'سؤال'])} ${i + 1} · ${L(UI.kinds[q.kind] || UI.kinds.mcq)}</div>
      <div class="q-text">${L(q.q)}</div>
      ${q.code ? codeBlock(q.code, 'c', '') : ''}
      <div class="opts">${q.opts.map((o, j) => `<button class="opt" data-o="${j}">${letters[j]}. ${L(o)}</button>`).join('')}</div>
      <div class="feedback" hidden></div>
    </div>`).join('');
  return `<div class="quiz" data-quiz="${qi}">
    <div class="quiz-head"><span>📝 ${L(b.title)}</span><span class="grow"></span>
      <span class="quiz-score">${L(UI.score)}: <b>0</b> / ${b.items.length}</span>
      <button class="small-btn" data-quiz-reset>${L(UI.reset)}</button></div>${items}</div>`;
}

function answerKey(qi, i) { const q = QUIZ_STORE[qi]; return `${q.lid}:${plain(L(q.block.title[0]))}:${i}`; }

function showAnswer(quizEl, qEl, chosen) {
  const qi = +quizEl.dataset.quiz, i = +qEl.dataset.i;
  const q = QUIZ_STORE[qi].block.items[i];
  const ok = chosen === q.answer;
  $$('.opt', qEl).forEach(btn => {
    const j = +btn.dataset.o;
    btn.disabled = true;
    if (j === q.answer) btn.classList.add('correct');
    if (j === chosen && !ok) btn.classList.add('wrong');
  });
  const fb = $('.feedback', qEl);
  fb.hidden = false;
  fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
  fb.innerHTML = ok
    ? `✅ <b>${L(UI.correct)}</b> ${L(q.exp)}`
    : `❌ <b>${L(UI.wrong)}</b> ${L(UI.correctIs)} <b>${'ABCDEFG'[q.answer]}. ${L(q.opts[q.answer])}</b><br>${L(q.exp)}`;
  qEl.dataset.done = ok ? 'ok' : 'bad';
  const score = $$('.q', quizEl).filter(e => e.dataset.done === 'ok').length;
  $('.quiz-score b', quizEl).textContent = score;
}

function initQuizzes(root) {
  $$('.quiz', root).forEach(quizEl => {
    const qi = +quizEl.dataset.quiz;
    // restore saved answers
    $$('.q', quizEl).forEach(qEl => {
      const saved = QUIZ_ANSWERS[answerKey(qi, +qEl.dataset.i)];
      if (saved != null) showAnswer(quizEl, qEl, saved);
    });
    quizEl.addEventListener('click', e => {
      const opt = e.target.closest('.opt');
      if (opt && !opt.disabled) {
        const qEl = opt.closest('.q');
        const chosen = +opt.dataset.o;
        QUIZ_ANSWERS[answerKey(qi, +qEl.dataset.i)] = chosen;
        store.set('sys02-answers', QUIZ_ANSWERS);
        showAnswer(quizEl, qEl, chosen);
      }
      if (e.target.closest('[data-quiz-reset]')) {
        $$('.q', quizEl).forEach(qEl => {
          delete QUIZ_ANSWERS[answerKey(qi, +qEl.dataset.i)];
          delete qEl.dataset.done;
          $$('.opt', qEl).forEach(b => { b.disabled = false; b.classList.remove('correct', 'wrong'); });
          $('.feedback', qEl).hidden = true;
        });
        store.set('sys02-answers', QUIZ_ANSWERS);
        $('.quiz-score b', quizEl).textContent = '0';
      }
    });
  });
}

/* ----- 5.4 Copy buttons & reveal buttons (event delegation) ----- */
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  // fallback for file:// pages
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
    ta.remove();
  });
}
document.addEventListener('click', e => {
  const cb = e.target.closest('[data-copy]');
  if (cb) {
    copyText(CODE_STORE[+cb.dataset.copy]).then(() => {
      cb.textContent = L(UI.copied); cb.classList.add('done');
      setTimeout(() => { cb.textContent = L(UI.copy); cb.classList.remove('done'); }, 1400);
    }).catch(() => { cb.textContent = '✗'; });
  }
  const rb = e.target.closest('[data-reveal]');
  if (rb) {
    const a = rb.nextElementSibling;
    a.hidden = !a.hidden;
    rb.textContent = L(a.hidden ? UI.show : UI.hide);
  }
});

/* ----- 5.5 Search ----- */
let SEARCH_INDEX = [];

function blockText(b) {
  switch (b.t) {
    case 'p': case 'note': case 'html': return L(b.txt);
    case 'ul': case 'ol': return b.items.map(L).join(' · ');
    case 'code': return L(b.title) + ' ' + L(b.code);
    case 'table': return [b.head, ...b.rows].map(r => r.map(L).join(' | ')).join(' · ');
    case 'cards': return b.items.map(c => L(c.t) + ': ' + L(c.d)).join(' · ');
    case 'flow': return b.steps.map(s => L([s[0], s[1]])).join(' → ');
    case 'stack': return b.layers.map(s => L([s[0], s[1]])).join(' · ');
    case 'quiz': return b.items.map(q => L(q.q)).join(' · ');
    case 'reveal': return L(b.q) + ' ' + L(b.a);
    case 'compare': return b.changes.map(L).join(' · ');
    case 'details': return L(b.txt);
    default: return '';
  }
}

function buildSearchIndex() {
  SEARCH_INDEX = [];
  LESSONS.forEach(les => {
    let hc = 0, anchor = les.id, where = L(les.short);
    const walk = blocks => blocks.forEach(b => {
      if (b.t === 'h2' || b.t === 'h3') {
        hc++; anchor = `${les.id}--h${hc}`; where = L(les.short) + ' › ' + plain(L(b.txt));
        SEARCH_INDEX.push({ lid: les.id, anchor, where, text: plain(L(b.txt)), weight: 3 });
        return;
      }
      if (b.t === 'ref') {
        SEARCH_INDEX.push({ lid: les.id, anchor: `${les.id}--r-${b.name.replace(/\W/g, '')}`, where: L(les.short) + ' › ' + b.name,
          text: b.name + ' ' + b.proto + ' ' + b.header + ' ' + L(b.purpose), weight: 4 });
        return;
      }
      const t = plain(blockText(b));
      if (t) SEARCH_INDEX.push({ lid: les.id, anchor, where, text: t, weight: 1 });
      if (b.t === 'details') walk(b.blocks);
    });
    SEARCH_INDEX.push({ lid: les.id, anchor: les.id, where: L(les.short), text: plain(L(les.title) + ' ' + L(les.lead)), weight: 2 });
    walk(les.blocks);
  });
  GLOSSARY.forEach((g, i) => SEARCH_INDEX.push({ lid: 'glossary', anchor: `glossary--g${i}`, where: L(['Glossary', 'المسرد']) + ' › ' + g[0], text: g[0] + ' — ' + L([g[1], g[2]]), weight: 3 }));
}

function searchFor(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const best = new Map();
  SEARCH_INDEX.forEach(entry => {
    const low = entry.text.toLowerCase();
    if (!terms.every(t => low.includes(t) || entry.where.toLowerCase().includes(t))) return;
    let score = entry.weight;
    terms.forEach(t => { if (entry.where.toLowerCase().includes(t)) score += 2; });
    const prev = best.get(entry.anchor);
    if (!prev || prev.score < score) best.set(entry.anchor, { ...entry, score });
  });
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, 14);
}

function snippet(text, terms) {
  const low = text.toLowerCase();
  let pos = -1;
  for (const t of terms) { pos = low.indexOf(t); if (pos >= 0) break; }
  const start = Math.max(0, pos - 40);
  let s = (start > 0 ? '…' : '') + text.slice(start, start + 130) + (text.length > start + 130 ? '…' : '');
  s = esc(s);
  terms.forEach(t => {
    if (t.length < 2) return;
    const re = new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    s = s.replace(re, '<mark>$1</mark>');
  });
  return s;
}

function initSearch() {
  const input = $('#search'), box = $('#searchResults');
  let active = -1;
  const close = () => { box.hidden = true; active = -1; };
  const run = () => {
    const q = input.value.trim();
    if (q.length < 2) { close(); return; }
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const res = searchFor(q);
    box.innerHTML = res.length
      ? res.map(r => `<button data-go="${r.anchor}"><div class="sr-where">${esc(r.where)}</div><div class="sr-text">${snippet(r.text, terms)}</div></button>`).join('')
      : `<div class="sr-empty">${L(UI.noResults)}</div>`;
    box.hidden = false; active = -1;
  };
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
  input.addEventListener('focus', run);
  input.addEventListener('keydown', e => {
    const items = $$('button', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((b, i) => b.classList.toggle('active', i === active));
      items[active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const target = items[active >= 0 ? active : 0];
      if (target) target.click();
    } else if (e.key === 'Escape') { close(); input.blur(); }
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    close(); input.value = '';
    goTo(b.dataset.go);
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search-wrap')) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
  });
}

/* ----- 5.6 Navigation, routing, progress ----- */
let currentLesson = null;
let visited = store.get('sys02-visited', []);

function goTo(anchor) {
  if (location.hash === '#' + anchor) route(); else location.hash = anchor;
}

function renderNav() {
  const nav = $('#nav');
  nav.innerHTML = `<div class="side-title">${L(UI.lessons)}</div>` + LESSONS.map((l, i) => `
    <a class="nav-link ${currentLesson === l.id ? 'active' : ''}" href="#${l.id}">
      <span class="nav-num">${l.icon}</span><span class="nav-text">${i}. ${esc(L(l.short))}</span>
      ${visited.includes(l.id) ? '<span class="nav-check">✓</span>' : ''}</a>
    ${currentLesson === l.id ? '<div class="nav-sub" id="navSub"></div>' : ''}`).join('');
  const sub = $('#navSub');
  if (sub) sub.innerHTML = $$('#content h2').map(h => `<a href="#${h.id}">${esc(h.textContent)}</a>`).join('');
  const pct = Math.round(100 * visited.length / LESSONS.length);
  $('#progress').innerHTML = `${L(UI.progress)}: ${visited.length} / ${LESSONS.length} ${L(UI.lessonsDone)}<div class="progress-bar"><span style="width:${pct}%"></span></div>`;
}

function renderLesson(id) {
  const idx = Math.max(0, LESSONS.findIndex(l => l.id === id));
  const les = LESSONS[idx];
  currentLesson = les.id;
  headingCounter = 0; CODE_STORE = []; QUIZ_STORE = []; WIDGET_STORE = [];
  const content = $('#content');
  content.innerHTML = `
    <header class="lesson-head">
      <div class="crumb">SYS02 · ${L(['Lesson', 'الدرس'])} ${idx} / ${LESSONS.length - 1}</div>
      <h1>${les.icon} ${L(les.title)}</h1>
      <p class="lead">${L(les.lead)}</p>
    </header>` + renderBlocks(les.blocks, les.id);
  initQuizzes(content);
  initWidgets(content);
  // previous / next
  const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
  $('#pager').innerHTML =
    (prev ? `<a class="prev" href="#${prev.id}"><small>← ${L(UI.prev)}</small>${prev.icon} ${esc(L(prev.short))}</a>` : '<span></span>') +
    (next ? `<a class="next" href="#${next.id}"><small>${L(UI.next)} →</small>${next.icon} ${esc(L(next.short))}</a>` : '');
  if (!visited.includes(les.id)) { visited.push(les.id); store.set('sys02-visited', visited); }
  document.title = `${L(les.short)} — SYS02 Lab`;
  renderNav();
}

/* read the URL hash (#tp1 or #tp1--h3) and show the right lesson / section */
function route() {
  const hash = decodeURIComponent(location.hash.slice(1)) || 'home';
  const lid = hash.split('--')[0];
  const known = LESSONS.some(l => l.id === lid);
  if (!known) { location.hash = 'home'; return; }
  if (lid !== currentLesson) renderLesson(lid);
  document.body.classList.remove('menu-open');
  if (hash.includes('--')) {
    const el = document.getElementById(hash);
    if (el) {
      if (el.closest('details')) el.closest('details').open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    }
  } else {
    window.scrollTo({ top: 0 });
  }
}

/* ---------------------------------------------------------------------
   6. WIDGETS
   --------------------------------------------------------------------- */
const WIDGET_STATE = {};   // keeps simulator state when the language changes

function initWidgets(root) {
  $$('[data-widget]', root).forEach(el => {
    const w = WIDGET_STORE[+el.dataset.widget];
    const fn = WIDGETS[w.name];
    if (fn) fn(el, w.opts || {}, w.key);
  });
}

/* split a command line like the shell does (spaces, quotes, > and >>) */
function shellSplit(line) {
  const tokens = []; let cur = '', quote = null, has = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = null; else cur += c;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; has = true; continue; }
    if (c === '>') {
      if (has) { tokens.push(cur); cur = ''; has = false; }
      if (line[i + 1] === '>') { tokens.push({ op: '>>' }); i++; } else tokens.push({ op: '>' });
      continue;
    }
    if (c === '|') { if (has) { tokens.push(cur); cur = ''; has = false; } tokens.push({ op: '|' }); continue; }
    if (/\s/.test(c)) { if (has) { tokens.push(cur); cur = ''; has = false; } continue; }
    cur += c; has = true;
  }
  if (quote) return { error: 'unexpected EOF while looking for matching quote' };
  if (has) tokens.push(cur);
  return { tokens };
}

const WIDGETS = {
  /* --- argc / argv visualiser --- */
  argv(el) {
    el.innerHTML = `
      <div class="widget-title">🔎 ${L(['argc / argv visualiser', 'مُصوِّر argc / argv'])} <span class="badge">${L(['interactive', 'تفاعلي'])}</span></div>
      <p>${L(['Type a command line and watch how the shell splits it:', 'اكتب سطر أوامر وشاهد كيف يقطّعه الـ shell:'])}</p>
      <input type="text" value='./hello Ahmed Sara' aria-label="command line">
      <div class="row"><label>${L(['Program:', 'البرنامج:'])}
        <select>
          <option value="hello2">hello.c (v2: argv[1] only)</option>
          <option value="hello3" selected>hello.c (v3: list of names)</option>
          <option value="tp1exo2">tp1exo2.c</option>
        </select></label></div>
      <div class="kv"><div><b>argc</b><span class="argc"></span></div><div><b>${L(['user arguments', 'معاملات المستخدم'])}</b><span class="nuser"></span></div></div>
      <div class="argv-cells"></div>
      <div class="mono-out"></div>`;
    const input = $('input', el), sel = $('select', el);
    const update = () => {
      const r = shellSplit(input.value.trim());
      const argv = (r.tokens || []).filter(t => typeof t === 'string');
      if (!argv.length) argv.push('./hello');
      $('.argc', el).textContent = argv.length;
      $('.nuser', el).textContent = argv.length - 1;
      $('.argv-cells', el).innerHTML = argv.map((a, i) =>
        `<div class="argv-cell"><div class="idx">argv[${i}]</div><div class="val">"${esc(a)}"</div></div>`).join('') +
        `<div class="argv-cell null"><div class="idx">argv[${argv.length}]</div><div class="val">NULL</div></div>`;
      const prog = PROGRAMS[sel.value];
      $('.mono-out', el).textContent = r.error ? 'bash: ' + r.error : '$ ' + input.value.trim() + '\n' + prog.run(argv, null).out;
    };
    input.addEventListener('input', update); sel.addEventListener('change', update);
    update();
  },

  /* --- permission calculator (+ umask) --- */
  perm(el, opts) {
    const who = [['user', 'المالك (user)'], ['group', 'المجموعة (group)'], ['others', 'الآخرون (others)']];
    const macros = [['S_IRUSR', 'S_IWUSR', 'S_IXUSR'], ['S_IRGRP', 'S_IWGRP', 'S_IXGRP'], ['S_IROTH', 'S_IWOTH', 'S_IXOTH']];
    el.innerHTML = `
      <div class="widget-title">🔐 ${L(['Permission calculator', 'حاسبة الصلاحيات'])} <span class="badge">${L(['interactive', 'تفاعلي'])}</span></div>
      <div class="perm-grid">
        <span></span><span class="h">r (4)</span><span class="h">w (2)</span><span class="h">x (1)</span>
        ${who.map((w, i) => `<span class="h">${L(w)}</span>` + ['r', 'w', 'x'].map((p, j) =>
          `<label><input type="checkbox" data-bit="${8 - (i * 3 + j)}"> ${p}</label>`).join('')).join('')}
      </div>
      <div class="row"><label>${L(['Or type an octal value:', 'أو اكتب قيمة ثمانية:'])} <input type="text" class="oct-in" maxlength="4"></label>
      ${opts.umask ? `<label>umask: <input type="text" class="umask-in" value="0022" maxlength="4"></label>` : ''}</div>
      <div class="kv">
        <div><b>${L(['symbolic', 'رمزي'])}</b><span class="sym"></span></div>
        <div><b>${L(['octal', 'ثماني'])}</b><span class="oct"></span></div>
        <div><b>chmod</b><span class="chm"></span></div>
        ${opts.umask ? `<div><b>${L(['after umask', 'بعد الـ umask'])}</b><span class="fin"></span></div>` : ''}
      </div>
      <div class="mono-out macros"></div>`;
    const boxes = $$('input[type=checkbox]', el);
    const octIn = $('.oct-in', el), umIn = $('.umask-in', el);
    const symOf = m => ['r', 'w', 'x', 'r', 'w', 'x', 'r', 'w', 'x'].map((c, k) => (m & (1 << (8 - k))) ? c : '-').join('');
    const value = () => boxes.reduce((m, b) => m | (b.checked ? 1 << +b.dataset.bit : 0), 0);
    const show = () => {
      const m = value();
      const o = m.toString(8).padStart(3, '0');
      $('.sym', el).textContent = '-' + symOf(m);
      $('.oct', el).textContent = '0' + o;
      $('.chm', el).textContent = 'chmod ' + o + ' f';
      const used = [];
      macros.forEach((row, i) => row.forEach((name, j) => { if (m & (1 << (8 - (i * 3 + j)))) used.push(name); }));
      let txt = 'mode_t mode = ' + (used.length ? used.join(' | ') : '0') + ';   /* 0' + o + ' */';
      if (umIn) {
        const um = parseInt(umIn.value || '0', 8);
        if (!isNaN(um)) {
          const fin = m & ~um & 0o777;
          $('.fin', el).textContent = '-' + symOf(fin) + '  (0' + fin.toString(8).padStart(3, '0') + ')';
          txt += '\n/* final = 0' + o + ' & ~0' + (um & 0o777).toString(8).padStart(3, '0') + ' = 0' + fin.toString(8).padStart(3, '0') + ' */';
        }
      }
      $('.macros', el).textContent = txt;
    };
    const setFromOct = s => {
      const v = parseInt(s, 8);
      if (isNaN(v) || /[89]/.test(s)) return;
      boxes.forEach(b => { b.checked = !!(v & (1 << +b.dataset.bit)); });
      show();
    };
    boxes.forEach(b => b.addEventListener('change', () => { octIn.value = value().toString(8).padStart(3, '0'); show(); }));
    octIn.addEventListener('input', () => setFromOct(octIn.value));
    if (umIn) umIn.addEventListener('input', show);
    octIn.value = opts.mode || '644';
    setFromOct(octIn.value);
  },

  /* --- read() step by step --- */
  readloop(el) {
    el.innerHTML = `
      <div class="widget-title">📖 ${L(['read() step by step', 'read() خطوة بخطوة'])} <span class="badge">${L(['interactive', 'تفاعلي'])}</span></div>
      <p>${L(['File content (\\n = newline):', 'محتوى الملف (\\n = سطر جديد):'])}</p>
      <input type="text" class="content" value="Hi!\\n">
      <div class="row">
        <label>count = <select class="cnt"><option>1</option><option selected>2</option><option>4</option></select></label>
        <button class="btn step">read(fd, buf, count)</button>
        <button class="btn ghost rst">${L(UI.reset)}</button>
      </div>
      <div class="byte-list"></div>
      <div class="mono-out log"></div>`;
    let bytes = [], pos = 0, log = [];
    const load = () => {
      const txt = $('.content', el).value.replace(/\\n/g, '\n');
      bytes = Array.from(new TextEncoder().encode(txt));
      pos = 0; log = [L(['/* fd = open("file", O_RDONLY) -> 3 */', '/* fd = open("file", O_RDONLY) -> 3 */'])];
      draw();
    };
    const label = b => b === 10 ? '\\n' : (b >= 32 && b < 127 ? String.fromCharCode(b) : '·');
    const draw = (cur = []) => {
      $('.byte-list', el).innerHTML = bytes.length ? bytes.map((b, i) =>
        `<div class="byte ${cur.includes(i) ? 'cur' : (i < pos ? 'done' : '')}">${esc(label(b))}<small>${b.toString(16).padStart(2, '0')}</small></div>`).join('')
        : `<em>${L(['(empty file)', '(ملف فارغ)'])}</em>`;
      $('.log', el).textContent = log.join('\n');
    };
    $('.step', el).addEventListener('click', () => {
      const count = +$('.cnt', el).value;
      const n = Math.min(count, bytes.length - pos);
      if (n <= 0) {
        log.push(`read() = 0   -> ${L(['end of file (EOF): stop the loop', 'نهاية الملف (EOF): أوقف الحلقة'])}`);
        draw(); return;
      }
      const cur = []; for (let i = 0; i < n; i++) cur.push(pos + i);
      pos += n;
      log.push(`read() = ${n}   ${L(['bytes', 'بايت'])}: ${cur.map(i => label(bytes[i])).join(' ')}   (${L(['offset now', 'الموضع الآن'])} = ${pos})`);
      draw(cur);
    });
    $('.rst', el).addEventListener('click', load);
    $('.content', el).addEventListener('change', load);
    load();
  },

  /* --- bytes vs characters --- */
  bytes(el) {
    el.innerHTML = `
      <div class="widget-title">🔢 ${L(['Bytes vs characters (UTF-8)', 'البايتات مقابل الحروف (UTF-8)'])} <span class="badge">${L(['interactive', 'تفاعلي'])}</span></div>
      <textarea class="txt">Bonjour
سلام
é 😀</textarea>
      <div class="kv">
        <div><b>${L(['characters', 'الحروف'])}</b><span class="nc"></span></div>
        <div><b>${L(['bytes (taille / wc -c)', 'البايتات (taille / wc -c)'])}</b><span class="nb"></span></div>
        <div><b>${L(['lines (\\n)', 'الأسطر (\\n)'])}</b><span class="nl"></span></div>
      </div>
      <div class="byte-list chars"></div>`;
    const ta = $('.txt', el);
    const enc = new TextEncoder();
    const update = () => {
      const s = ta.value + '\n';   // a text file normally ends with a newline
      const chars = Array.from(s);
      $('.nc', el).textContent = chars.length;
      $('.nb', el).textContent = enc.encode(s).length;
      $('.nl', el).textContent = (s.match(/\n/g) || []).length;
      $('.chars', el).innerHTML = chars.map(c => {
        const b = Array.from(enc.encode(c)).map(x => x.toString(16).padStart(2, '0')).join(' ');
        return `<div class="byte">${c === '\n' ? '\\n' : esc(c)}<small>${b} (${enc.encode(c).length})</small></div>`;
      }).join('');
    };
    ta.addEventListener('input', update);
    update();
  },

  /* --- mount demo --- */
  mountdemo(el) {
    let mounted = false;
    const draw = () => {
      el.innerHTML = `
        <div class="widget-title">🔗 ${L(['What does mount do?', 'ماذا يفعل mount؟'])} <span class="badge">${L(['interactive', 'تفاعلي'])}</span></div>
        <div class="mount-demo">
          <div class="md-box on"><h5>/dev/sdz1 (vfat)</h5>
            <div class="md-file">📄 fich</div><div class="md-file">📄 cours.pdf</div><div class="md-file">🖼️ photo.jpg</div>
            <small>${L(['files stored ON the USB partition', 'ملفات مخزّنة على قسم USB'])}</small></div>
          <div class="md-link ${mounted ? 'on' : ''}">${mounted ? '🔗' : '⛓️‍💥'}</div>
          <div class="md-box ${mounted ? 'on' : ''}"><h5>/media/usb</h5>
            ${mounted ? '<div class="md-file">📄 fich</div><div class="md-file">📄 cours.pdf</div><div class="md-file">🖼️ photo.jpg</div>'
                      : `<div class="md-file"><em>${L(['(empty directory)', '(مجلد فارغ)'])}</em></div>`}
            <small>${L(['a folder of the main disk', 'مجلد في القرص الرئيسي'])}</small></div>
        </div>
        <div class="mono-out">${mounted ? '# mount -t vfat /dev/sdz1 /media/usb\n# ls /media/usb\ncours.pdf  fich  photo.jpg'
                                         : '# umount /media/usb\n# ls /media/usb\n(nothing)'}</div>
        <p>${mounted ? L(['Mounted: opening /media/usb now shows the files of the USB partition.', 'مركَّب: فتح /media/usb يعرض الآن ملفات قسم USB.'])
                     : L(['Not mounted: /media/usb is just an empty folder. The files are still safe on /dev/sdz1.', 'غير مركَّب: /media/usb مجرد مجلد فارغ. الملفات ما زالت سليمة على /dev/sdz1.'])}</p>
        <button class="btn">${mounted ? 'umount /media/usb' : 'mount /dev/sdz1 /media/usb'}</button>`;
      $('.btn', el).addEventListener('click', () => { mounted = !mounted; draw(); });
    };
    draw();
  },

  /* --- glossary with filter --- */
  glossary(el) {
    el.classList.remove('widget');
    el.innerHTML = `<div class="widget glossary-filter"><input type="text" placeholder="${esc(L(['Filter terms…', 'تصفية المصطلحات…']))}" style="direction:auto;text-align:start;font-family:inherit"></div>
      <div class="gl-list">${GLOSSARY.map((g, i) => `<div class="gl-item" id="glossary--g${i}"><h4>${esc(g[0])}</h4><p>${esc(L([g[1], g[2]]))}</p></div>`).join('')}</div>`;
    const input = $('input', el);
    input.addEventListener('input', () => {
      const q = input.value.toLowerCase();
      $$('.gl-item', el).forEach(it => { it.hidden = q && !it.textContent.toLowerCase().includes(q); });
    });
  },

  /* --- simulators (defined in section 7) --- */
  progsim(el, opts, key) { createProgSim(el, opts, key); },
  disksim(el, opts, key) { createDiskSim(el, opts, key); }
};

/* ---------------------------------------------------------------------
   7. SIMULATORS
   Two fake Linux terminals written in JavaScript. They NEVER run real
   commands: everything lives in a JavaScript object in this page.
   --------------------------------------------------------------------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad2 = n => String(n).padStart(2, '0');
function fmtDate(ms) {
  const d = new Date(ms);
  return `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, ' ')} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
const utf8 = s => new TextEncoder().encode(s);
function normPath(path, cwd, home) {
  if (!path) return cwd;
  if (path === '~' || path.startsWith('~/')) path = home + path.slice(1);
  const parts = (path.startsWith('/') ? path : cwd + '/' + path).split('/');
  const out = [];
  for (const p of parts) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop(); else out.push(p);
  }
  return '/' + out.join('/');
}
const dirname = p => (p === '/' ? '/' : (p.slice(0, p.lastIndexOf('/')) || '/'));
const basename = p => p.slice(p.lastIndexOf('/') + 1) || '/';
const joinPath = (dir, name) => (dir === '/' ? '' : dir) + '/' + name;
const ERRMSG = { ENOENT: 'No such file or directory', EACCES: 'Permission denied', EEXIST: 'File exists', EISDIR: 'Is a directory', ENOTDIR: 'Not a directory' };
const permString = mode => 'rwxrwxrwx'.split('').map((c, i) => (mode & (1 << (8 - i))) ? c : '-').join('');

/* result builder: keeps stdout / stderr in the right order */
function R() {
  const seq = [];
  return { o(t) { seq.push(['o', t]); }, e(t) { seq.push(['e', t]); }, done(code = 0) { return { seq, code }; } };
}

/* ----- 7.1 Generic terminal component ----- */
function makeTerminal(host, cfg) {
  // cfg: { title, chips, state, prompt(), isRoot(), onCommand(line, term) }
  let groups = cfg.chips || [];
  if (groups.length && (typeof groups[0] === 'string' || groups[0].seq)) groups = [{ items: groups }];
  const chipList = [];
  const chipsHtml = groups.map(g => `${g.title ? `<div class="small" style="margin-top:8px;font-weight:600">${esc(L(g.title))}</div>` : ''}
    <div class="chips">${g.items.map(it => {
      const id = chipList.push(it) - 1;
      const label = typeof it === 'string' ? (it === '' ? '⏎ Enter' : it) : L(it.label);
      return `<button class="chip ${it.risky ? 'risky' : ''}" data-chip="${id}" title="${esc(typeof it === 'string' ? it : L(it.label))}">${esc(label)}</button>`;
    }).join('')}</div>`).join('');

  const wrap = document.createElement('div');
  wrap.innerHTML = `${chipsHtml}
    <div class="term">
      <div class="term-bar"><span class="dots"><i></i><i></i><i></i></span><span>${esc(cfg.title)}</span></div>
      <div class="term-out" aria-live="polite"></div>
      <div class="term-line"><span class="term-prompt"></span>
        <input class="term-in" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="terminal input"></div>
    </div>`;
  host.appendChild(wrap);
  const out = $('.term-out', wrap), input = $('.term-in', wrap), promptEl = $('.term-prompt', wrap);
  const st = cfg.state;

  const append = (text, cls) => {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.textContent = text === '' ? ' ' : text;
    out.appendChild(d);
  };
  const term = {
    print(text, cls = '') {
      st.lines.push([text, cls]);
      if (st.lines.length > 800) st.lines.splice(0, st.lines.length - 800);
      append(text, cls);
      out.scrollTop = out.scrollHeight;
    },
    clear() { st.lines.length = 0; out.innerHTML = ''; },
    refresh() {
      promptEl.textContent = cfg.prompt();
      promptEl.classList.toggle('root', !!(cfg.isRoot && cfg.isRoot()));
    },
    run(line) {
      term.print(cfg.prompt() + line, 'cmd');
      if (line.trim()) { st.hist.push(line); st.hi = st.hist.length; }
      try { cfg.onCommand(line, term); }
      catch (err) { term.print('Simulator error: ' + err.message, 'err'); console.error(err); }
      term.refresh();
      out.scrollTop = out.scrollHeight;
    }
  };
  st.lines.forEach(([t, c]) => append(t, c));
  out.scrollTop = out.scrollHeight;
  term.refresh();

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const v = input.value; input.value = ''; term.run(v); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (st.hi > 0) { st.hi--; input.value = st.hist[st.hi] || ''; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (st.hi < st.hist.length) { st.hi++; input.value = st.hist[st.hi] || ''; } }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); term.clear(); }
  });
  out.addEventListener('click', () => { if (!window.getSelection().toString()) input.focus({ preventScroll: true }); });
  wrap.addEventListener('click', e => {
    const chip = e.target.closest('[data-chip]');
    if (!chip) return;
    const it = chipList[+chip.dataset.chip];
    if (typeof it === 'string') term.run(it);
    else it.seq.forEach(cmd => term.run(cmd));
    input.focus({ preventScroll: true });
  });
  return term;
}

/* print a program result ({seq} or {out, err}) */
function printResult(t, res) {
  const seq = res.seq || [['o', res.out || ''], ['e', res.err || '']];
  seq.forEach(([s, txt]) => { if (txt) t.print(txt.replace(/\n$/, ''), s === 'e' ? 'err' : ''); });
  if (res.hint) t.print(res.hint, 'hint');
}

/* ----- 7.2 The TP1/TP2 programs, re-written in JavaScript ----- */
const PROGRAMS = {
  hello1: { run: () => ({ out: 'Bonjour\n', code: 8 }) },     // void main: random status (often printf's 8)
  hello2: { run: argv => ({ out: argv.length > 1 ? `Bonjour ${argv[1]}\n` : 'Bonjour Inconnu!\n' }) },
  hello3: { run: argv => ({ out: argv.length > 1 ? argv.slice(1).map(a => `Bonjour ${a}\n`).join('') : 'Bonjour Inconnu!\n' }) },
  tp1exo2: {
    run(argv) {
      let o = `Bonjour Je suis le programme ${argv[0]} et j'ai ${argv.length - 1} argument(s)\n`;
      if (argv.length > 1) { o += 'Voici mes arguments:\n'; argv.slice(1).forEach((a, i) => { o += `argument ${i + 1}: ${a}\n`; }); }
      return { out: o };
    }
  },
  existFile: {
    run(argv, fs) {
      if (argv.length !== 2) return { err: `Usage: ${argv[0]} <file>\n`, code: 1 };
      return { out: fs.exists(argv[1]) ? `File: ${argv[1]} exists\n` : `File: ${argv[1]} does not exist\n` };
    }
  },
  printchar: {
    run(argv, fs) {
      const r = R();
      if (argv.length === 1) { r.o(`Manque d'arguments!\nUsage: ${argv[0]} [filename] ...\n`); return r.done(1); }
      const x = fs.openRead(argv[1]);
      if (x.err) { r.e(`${argv[1]}: ${ERRMSG[x.err]}\n`); return r.done(1); }
      if (x.node.type === 'dir') { r.e('read: Is a directory\n'); r.o('\n'); return r.done(0); }
      const b = utf8(x.node.content);
      r.o((b.length ? (b[0] < 128 ? String.fromCharCode(b[0]) : '�') : '') + '\n');
      return r.done(0);
    }
  },
  cat: {
    run(argv, fs) {
      const r = R(); let code = 0;
      if (argv.length === 1) { r.e(`Manque d'arguments!\nUsage: ${argv[0]} [filename] ...\n`); return r.done(1); }
      argv.slice(1).forEach(f => {
        const x = fs.openRead(f);
        if (x.err) { r.e(`${f}: ${ERRMSG[x.err]}\n`); code = 1; return; }
        if (x.node.type === 'dir') { r.e(`${f}: Is a directory\n`); code = 1; return; }
        r.o(x.node.content);
      });
      return r.done(code);
    }
  },
  taille: {
    run(argv, fs) {
      const r = R(); let code = 0;
      if (argv.length === 1) { r.e(`Manque d'arguments!\nUsage: ${argv[0]} fichier ...\n`); return r.done(1); }
      argv.slice(1).forEach(f => {
        const x = fs.openRead(f);
        if (x.err) { r.e(`${f}: ${ERRMSG[x.err]}\n`); code = 1; return; }
        if (x.node.type === 'dir') { r.e(`${f}: Is a directory\n`); code = 1; return; }
        r.o(`${f} : ${fs.size(x.node)} octet(s)\n`);
      });
      return r.done(code);
    }
  },
  creat: {
    run(argv, fs) {
      const r = R();
      if (argv.length !== 2) { r.o(`Usage: ${argv[0]} <File name>\n`); return r.done(1); }
      const w = fs.openWrite(argv[1], { excl: true, trunc: false, mode: 0o766 });
      if (w.err) { r.e(`open: ${ERRMSG[w.err]}\n`); return r.done(1); }
      return r.done(0);
    }
  },
  attributs: {
    run(argv, fs) {
      const r = R();
      if (argv.length !== 2) { r.e(`Usage: ${argv[0]} <file>\n`); return r.done(1); }
      const s = fs.stat(argv[1]);
      if (s.err) { r.e(`${argv[1]}: ${ERRMSG[s.err]}\n`); return r.done(1); }
      const n = s.node, m = n.mode;
      r.o(`Nom de fichier : ${argv[1]}\nDroits d'acces (mode octal) : ${(m & 0o777).toString(8)}\n`);
      r.o(n.type === 'dir' ? `${argv[1]} est un repertoire\n` : `${argv[1]} est un fichier regulier\n`);
      r.o(`Les droits d'acces de USER en mode symbolique sont : ${permString(m).slice(0, 3)}\n`);
      r.o(`Owner: ${fs.owner(n)}\nTaille: ${fs.size(n)}\n`);
      return r.done(0);
    }
  },
  lsl: {
    run(argv, fs) {
      const r = R();
      if (argv.length !== 2) { r.e(`Usage: ${argv[0]} <file>\n`); return r.done(1); }
      const s = fs.stat(argv[1]);
      if (s.err) { r.e(`${argv[1]}: ${ERRMSG[s.err]}\n`); return r.done(1); }
      const n = s.node;
      r.o(`${n.type === 'dir' ? 'd' : '-'}${permString(n.mode)} ${fs.nlink(s.abs, n)} ${fs.owner(n)} ${fs.owner(n)} ${fs.size(n)} ${fmtDate(n.mtime)} ${argv[1]}\n`);
      return r.done(0);
    }
  },
  cp: {
    run(argv, fs) {
      const r = R();
      if (argv.length !== 3) { r.e(`Usage: ${argv[0]} <source> <destination>\n`); return r.done(1); }
      const s = fs.openRead(argv[1]);
      if (s.err) { r.e(`${argv[1]}: ${ERRMSG[s.err]}\n`); return r.done(1); }
      const content = s.node.content, isDir = s.node.type === 'dir', prog = s.node.prog, size = s.node.size;
      const d = fs.openWrite(argv[2], { trunc: true, mode: 0o644 });   // O_TRUNC happens BEFORE reading
      if (d.err) { r.e(`${argv[2]}: ${ERRMSG[d.err]}\n`); return r.done(1); }
      if (isDir) { r.e(`${argv[1]}: Is a directory\n`); return r.done(1); }
      if (d.abs === s.abs) { d.node.content = ''; return r.done(0); }   // cp a a  ->  a is now empty!
      d.node.content = content;
      if (prog) { d.node.prog = prog; d.node.size = size; }
      return r.done(0);
    }
  },
  listdir: {
    run(argv, fs) {
      const r = R(); let rr = false, ff = false; const nonopt = [];
      for (const a of argv.slice(1)) {
        if (a.startsWith('-') && a.length > 1 && a !== '--') {
          for (const ch of a.slice(1)) {
            if (ch === 'r') rr = true;
            else if (ch === 'f') ff = true;
            else { r.e(`${argv[0]}: invalid option -- '${ch}'\nUsage: ${argv[0]} [-r] [-f] [directory]\n`); return r.done(1); }
          }
        } else nonopt.push(a);
      }
      const path = nonopt[0] || '.';
      const d = fs.opendir(path);
      if (d.err) { r.e(`${path}: ${ERRMSG[d.err]}\n`); return r.done(1); }
      d.entries.forEach(([name, type]) => {
        if ((!rr && !ff) || (rr && type === 'dir') || (ff && type === 'file')) r.o(name + '\n');
      });
      return r.done(0);
    }
  }
};

/* ----- 7.3 Practice terminal for TP1 / TP2 ----- */
const HOME = '/home/student';
const SOURCE_FILES = {
  TP1: { 'hello.c': ['hello1', SRC.hello1], 'hello2.c': ['hello2', SRC.hello2], 'hello3.c': ['hello3', SRC.hello3], 'tp1exo2.c': ['tp1exo2', SRC.tp1exo2] },
  TP2: { 'existFile.c': ['existFile', SRC.existFile], 'printchar.c': ['printchar', SRC.printchar], 'cat.c': ['cat', SRC.catSimple], 'taille.c': ['taille', SRC.taille],
         'creat.c': ['creat', SRC.creat], 'attributsInode.c': ['attributs', SRC.attributs], 'ls.c': ['lsl', SRC.lsl], 'cp.c': ['cp', SRC.cp], 'listdir.c': ['listdir', SRC.listdir2] }
};

function newProgState(cwd) {
  const fs = {}, t0 = Date.now();
  const D = (p, mode = 0o755, owner = 'student') => { fs[p] = { type: 'dir', mode, owner, mtime: t0 - 7200e3 }; };
  const F = (p, content, mode = 0o644, extra = {}) => { fs[p] = Object.assign({ type: 'file', content, mode, owner: 'student', mtime: t0 - 3600e3 }, extra); };
  D('/', 0o755, 'root'); D('/home', 0o755, 'root'); D('/tmp', 0o777, 'root'); D(HOME, 0o750);
  D(HOME + '/TP1'); D(HOME + '/TP2'); D(HOME + '/TP2/docs');
  Object.entries(SOURCE_FILES).forEach(([dir, files]) =>
    Object.entries(files).forEach(([name, [prog, code]]) => F(`${HOME}/${dir}/${name}`, code + '\n', 0o644, { compiles: prog, original: code + '\n' })));
  F(HOME + '/TP2/notes.txt', 'Bonjour SYS02\nLinux is fun\n');
  F(HOME + '/TP2/arabic.txt', 'سلام\n');
  F(HOME + '/TP2/empty.txt', '');
  F(HOME + '/TP2/secret.txt', 'top secret\n', 0o000);
  F(HOME + '/TP2/script.sh', '#!/bin/bash\necho "Bonjour from a script"\n', 0o755, { script: 'Bonjour from a script\n' });
  F(HOME + '/TP2/docs/readme.md', '# docs\n');
  F(HOME + '/TP2/docs/plan.txt', 'TP2 plan\n');
  D(HOME + '/TP2/docs/images');
  return { fs, cwd: cwd || HOME, umask: 0o022, status: 0, lines: [], hist: [], hi: 0 };
}

class ProgSim {
  constructor(st) { this.st = st; }
  get fs() { return this.st.fs; }
  prompt() {
    const c = this.st.cwd;
    const short = c === HOME ? '~' : c.startsWith(HOME + '/') ? '~' + c.slice(HOME.length) : c;
    return `student@sys02:${short}$ `;
  }
  abs(p) { return normPath(p, this.st.cwd, HOME); }
  owner(n) { return n.owner || 'student'; }
  can(n, what) {
    const shift = this.owner(n) === 'student' ? 6 : 0;
    return !!(n.mode & ({ r: 4, w: 2, x: 1 }[what] << shift));
  }
  children(dirAbs) {
    const pre = dirAbs === '/' ? '/' : dirAbs + '/';
    return Object.keys(this.fs).filter(p => p !== dirAbs && p.startsWith(pre) && !p.slice(pre.length).includes('/')).map(p => p.slice(pre.length));
  }
  size(n) { return n.type === 'dir' ? 4096 : (n.size != null ? n.size : utf8(n.content).length); }
  nlink(abs, n) { return n.type === 'dir' ? 2 + this.children(abs).filter(c => this.fs[joinPath(abs, c)].type === 'dir').length : 1; }
  checkParents(a) {         // every component of the path must be an existing, enterable directory
    let p = dirname(a);
    const chain = [];
    while (p !== '/') { chain.unshift(p); p = dirname(p); }
    for (const d of chain) {
      const n = this.fs[d];
      if (!n) return 'ENOENT';
      if (n.type !== 'dir') return 'ENOTDIR';
      if (!this.can(n, 'x')) return 'EACCES';
    }
    return null;
  }
  /* --- the "system calls" used by the programs --- */
  exists(p) { const a = this.abs(p); return !this.checkParents(a) && !!this.fs[a]; }
  stat(p) {
    const a = this.abs(p); const pe = this.checkParents(a);
    if (pe) return { err: pe };
    return this.fs[a] ? { node: this.fs[a], abs: a } : { err: 'ENOENT' };
  }
  openRead(p) {
    const s = this.stat(p);
    if (s.err) return s;
    if (!this.can(s.node, 'r')) return { err: 'EACCES' };
    return s;
  }
  openWrite(p, { excl = false, trunc = true, mode = 0o666 } = {}) {
    const a = this.abs(p); const pe = this.checkParents(a);
    if (pe) return { err: pe };
    const n = this.fs[a];
    if (n) {
      if (excl) return { err: 'EEXIST' };
      if (n.type === 'dir') return { err: 'EISDIR' };
      if (!this.can(n, 'w')) return { err: 'EACCES' };
      if (trunc) { n.content = ''; delete n.size; delete n.prog; }
      n.mtime = Date.now();
      return { node: n, abs: a };
    }
    const parent = this.fs[dirname(a)];
    if (!this.can(parent, 'w')) return { err: 'EACCES' };
    const nn = { type: 'file', content: '', mode: mode & ~this.st.umask & 0o777, owner: 'student', mtime: Date.now() };
    this.fs[a] = nn;
    return { node: nn, abs: a };
  }
  opendir(p) {
    const s = this.stat(p);
    if (s.err) return s;
    if (s.node.type !== 'dir') return { err: 'ENOTDIR' };
    if (!this.can(s.node, 'r')) return { err: 'EACCES' };
    const entries = [['.', 'dir'], ['..', 'dir']].concat(this.children(s.abs).map(c => [c, this.fs[joinPath(s.abs, c)].type]));
    return { entries, abs: s.abs };
  }
  lsLine(abs, n, name) {
    return `${n.type === 'dir' ? 'd' : '-'}${permString(n.mode)} ${this.nlink(abs, n)} ${this.owner(n)} ${this.owner(n)} ${String(this.size(n)).padStart(5)} ${fmtDate(n.mtime)} ${name}`;
  }

  /* --- one command line --- */
  exec(raw, t) {
    const st = this.st;
    let line = raw.trim();
    if (!line) return;
    line = line.replace(/\$\?/g, String(st.status)).replace(/\$HOME/g, HOME).replace(/\$USER/g, 'student');
    const sp = shellSplit(line);
    if (sp.error) { t.print('bash: ' + sp.error, 'err'); st.status = 2; return; }
    let toks = sp.tokens;
    if (toks.some(x => typeof x === 'object' && x.op === '|')) {
      t.print(L(['Simulator: pipes (|) are not supported in this terminal.', 'المحاكي: الأنابيب (|) غير مدعومة في هذه الطرفية.']), 'hint'); return;
    }
    let redir = null;
    const ri = toks.findIndex(x => typeof x === 'object');
    if (ri >= 0) {
      const target = toks[ri + 1];
      if (typeof target !== 'string') { t.print("bash: syntax error near unexpected token `newline'", 'err'); st.status = 2; return; }
      redir = { append: toks[ri].op === '>>', path: target };
      toks = toks.slice(0, ri).concat(toks.slice(ri + 2));
    }
    toks = toks.map(x => (x === '~' || x.startsWith('~/')) ? HOME + x.slice(1) : x);
    if (!toks.length) return;
    // the shell opens the redirection file BEFORE running the command
    let target = null;
    if (redir) {
      target = this.openWrite(redir.path, { trunc: !redir.append });
      if (target.err) { t.print(`bash: ${redir.path}: ${ERRMSG[target.err]}`, 'err'); st.status = 1; return; }
    }
    const res = this.run(toks);
    if (res.clear) { t.clear(); st.status = 0; return; }
    if (target) {
      const seq = res.seq || [['o', res.out || ''], ['e', res.err || '']];
      seq.forEach(([s, txt]) => { if (s === 'o') target.node.content += txt; else if (txt) t.print(txt.replace(/\n$/, ''), 'err'); });
      if (res.hint) t.print(res.hint, 'hint');
    } else printResult(t, res);
    st.status = res.code || 0;
  }

  run(toks) {
    const [cmd, ...args] = toks;
    if (cmd === 'sudo') return args.length ? this.run(args) : { err: 'usage: sudo command\n', code: 1 };
    if (cmd.includes('/')) return this.runFile(cmd, args);
    const b = Object.prototype.hasOwnProperty.call(PROG_BUILTINS, cmd) ? PROG_BUILTINS[cmd] : null;
    if (b) return b.call(this, args);
    const n = this.fs[this.abs(cmd)];
    const hint = n && (n.prog || n.script)
      ? L([`Tip: the program is in the current folder but not in PATH: type ./${cmd}`, `نصيحة: البرنامج موجود في المجلد الحالي لكنه ليس في PATH: اكتب ./${cmd}`]) : '';
    return { err: `${cmd}: command not found\n`, code: 127, hint };
  }

  runFile(path, args) {
    const s = this.stat(path);
    if (s.err) return { err: `bash: ${path}: ${ERRMSG[s.err]}\n`, code: 127 };
    const n = s.node;
    if (n.type === 'dir') return { err: `bash: ${path}: Is a directory\n`, code: 126 };
    if (!this.can(n, 'x')) return {
      err: `bash: ${path}: Permission denied\n`, code: 126,
      hint: path.endsWith('.c') ? L(['A .c file is source code: compile it with gcc first, then run the executable.', 'ملف .c هو شيفرة مصدرية: ترجمه أولًا بـ gcc ثم شغّل الملف التنفيذي.']) : ''
    };
    if (n.script) return { out: n.script };
    if (!n.prog) return { err: `bash: ${path}: cannot execute binary file: Exec format error\n`, code: 126 };
    return PROGRAMS[n.prog].run([path, ...args], this);
  }
}

/* shell commands of the practice terminal ("this" = the ProgSim) */
const PROG_BUILTINS = {
  help() {
    return { out: L([
`Supported commands (simulation):
  ls [-l] [-a] [path]   cd [dir]   pwd   cat file...   echo text [> file]
  touch f   mkdir [-p] d   rm [-r] f   chmod 644 f | chmod u+x f   umask [0022]
  wc [-c|-m|-l] f   whoami   date   clear   man <name>
  gcc [-Wall ...] file.c -o name      then run it with   ./name args...
  echo $?   (exit status of the last command)
Compilable sources: TP1: hello.c hello2.c hello3.c tp1exo2.c
  TP2: existFile.c printchar.c cat.c taille.c creat.c attributsInode.c ls.c cp.c listdir.c
Test files in ~/TP2: notes.txt arabic.txt empty.txt secret.txt (no rights) docs/`,
`الأوامر المدعومة (محاكاة):
  ls [-l] [-a] [path]   cd [dir]   pwd   cat file...   echo text [> file]
  touch f   mkdir [-p] d   rm [-r] f   chmod 644 f | chmod u+x f   umask [0022]
  wc [-c|-m|-l] f   whoami   date   clear   man <name>
  gcc [-Wall ...] file.c -o name      ثم شغّله بـ   ./name args...
  echo $?   (حالة خروج آخر أمر)
الملفات القابلة للترجمة: TP1: hello.c hello2.c hello3.c tp1exo2.c
  TP2: existFile.c printchar.c cat.c taille.c creat.c attributsInode.c ls.c cp.c listdir.c
ملفات الاختبار في ~/TP2: notes.txt arabic.txt empty.txt secret.txt (بدون صلاحيات) docs/`]) };
  },
  clear() { return { clear: true }; },
  whoami() { return { out: 'student\n' }; },
  date() { return { out: new Date().toString() + '\n' }; },
  pwd() { return { out: this.st.cwd + '\n' }; },
  exit() { return { hint: L(['(Simulator: the terminal stays open.)', '(المحاكي: تبقى الطرفية مفتوحة.)']) }; },
  history() { return { out: this.st.hist.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join('\n') + '\n' }; },
  man(args) {
    const name = args.filter(a => !/^\d$/.test(a))[0] || '';
    return { hint: L([`Simulator: see the “System calls reference” and “Linux commands” lessons for ${name}. On real Linux: man ${args.join(' ')}`,
                      `المحاكي: راجع درسي «مرجع استدعاءات النظام» و«أوامر Linux» من أجل ${name}. في Linux الحقيقي: man ${args.join(' ')}`]) };
  },
  echo(args) { return { out: args.join(' ') + '\n' }; },
  cd(args) {
    const p = args[0] || HOME;
    const s = this.stat(p);
    if (s.err) return { err: `bash: cd: ${p}: ${ERRMSG[s.err]}\n`, code: 1 };
    if (s.node.type !== 'dir') return { err: `bash: cd: ${p}: Not a directory\n`, code: 1 };
    if (!this.can(s.node, 'x')) return { err: `bash: cd: ${p}: Permission denied\n`, code: 1 };
    this.st.cwd = s.abs;
    return {};
  },
  ls(args) {
    const flags = args.filter(a => a.startsWith('-') && a.length > 1).join('');
    const long = flags.includes('l'), all = flags.includes('a');
    let paths = args.filter(a => !(a.startsWith('-') && a.length > 1));
    if (!paths.length) paths = ['.'];
    const r = R(); let code = 0;
    paths.forEach((p, idx) => {
      const s = this.stat(p);
      if (s.err) { r.e(`ls: cannot access '${p}': ${ERRMSG[s.err]}\n`); code = 2; return; }
      if (s.node.type === 'file') { r.o((long ? this.lsLine(s.abs, s.node, p) : p) + '\n'); return; }
      if (!this.can(s.node, 'r')) { r.e(`ls: cannot open directory '${p}': Permission denied\n`); code = 2; return; }
      if (paths.length > 1) r.o((idx ? '\n' : '') + p + ':\n');
      let names = this.children(s.abs).sort((x, y) => x.localeCompare(y));
      if (all) names = ['.', '..', ...names];
      if (long) {
        r.o(`total ${names.length * 4}\n`);
        names.forEach(nm => {
          const ca = nm === '.' ? s.abs : nm === '..' ? dirname(s.abs) : joinPath(s.abs, nm);
          r.o(this.lsLine(ca, this.fs[ca], nm) + '\n');
        });
      } else if (names.length) r.o(names.join('  ') + '\n');
    });
    return r.done(code);
  },
  cat(args) {
    const r = R(); let code = 0;
    args.forEach(f => {
      const x = this.openRead(f);
      if (x.err) { r.e(`cat: ${f}: ${ERRMSG[x.err]}\n`); code = 1; return; }
      if (x.node.type === 'dir') { r.e(`cat: ${f}: Is a directory\n`); code = 1; return; }
      r.o(x.node.content);
    });
    return r.done(code);
  },
  wc(args) {
    const opt = args.find(a => a.startsWith('-')) || '';
    const r = R(); let code = 0;
    args.filter(a => !a.startsWith('-')).forEach(f => {
      const x = this.openRead(f);
      if (x.err || x.node.type === 'dir') { r.e(`wc: ${f}: ${ERRMSG[x.err || 'EISDIR']}\n`); code = 1; return; }
      const c = x.node.content;
      const lines = (c.match(/\n/g) || []).length, bytes = utf8(c).length, chars = Array.from(c).length, words = c.split(/\s+/).filter(Boolean).length;
      if (opt === '-c') r.o(`${bytes} ${f}\n`);
      else if (opt === '-m') r.o(`${chars} ${f}\n`);
      else if (opt === '-l') r.o(`${lines} ${f}\n`);
      else r.o(`${String(lines).padStart(3)} ${String(words).padStart(3)} ${String(bytes).padStart(3)} ${f}\n`);
    });
    return r.done(code);
  },
  touch(args) {
    const r = R(); let code = 0;
    args.forEach(f => {
      const s = this.stat(f);
      if (!s.err) { s.node.mtime = Date.now(); return; }
      const w = this.openWrite(f, { trunc: false });
      if (w.err) { r.e(`touch: cannot touch '${f}': ${ERRMSG[w.err]}\n`); code = 1; }
    });
    return r.done(code);
  },
  mkdir(args) {
    const parents = args.includes('-p');
    const r = R(); let code = 0;
    args.filter(a => a !== '-p').forEach(d => {
      const a = this.abs(d);
      if (this.fs[a]) { if (!parents) { r.e(`mkdir: cannot create directory '${d}': File exists\n`); code = 1; } return; }
      const chain = [];
      let p = a;
      while (!this.fs[p]) { chain.unshift(p); p = dirname(p); }
      if (chain.length > 1 && !parents) { r.e(`mkdir: cannot create directory '${d}': No such file or directory\n`); code = 1; return; }
      if (this.fs[p].type !== 'dir' || !this.can(this.fs[p], 'w')) { r.e(`mkdir: cannot create directory '${d}': ${this.fs[p].type !== 'dir' ? 'Not a directory' : 'Permission denied'}\n`); code = 1; return; }
      chain.forEach(c => { this.fs[c] = { type: 'dir', mode: 0o777 & ~this.st.umask, owner: 'student', mtime: Date.now() }; });
    });
    return r.done(code);
  },
  rm(args) {
    const rec = args.some(a => /^-\w*r/i.test(a));
    const r = R(); let code = 0;
    args.filter(a => !a.startsWith('-')).forEach(f => {
      const s = this.stat(f);
      if (s.err) { r.e(`rm: cannot remove '${f}': ${ERRMSG[s.err]}\n`); code = 1; return; }
      if (s.abs === HOME || s.abs === '/' || !s.abs.startsWith(HOME + '/')) { r.e(`rm: cannot remove '${f}': Permission denied\n`); code = 1; return; }
      if (s.node.type === 'dir' && !rec) { r.e(`rm: cannot remove '${f}': Is a directory\n`); code = 1; return; }
      if (this.st.cwd === s.abs || this.st.cwd.startsWith(s.abs + '/')) this.st.cwd = dirname(s.abs);
      Object.keys(this.fs).forEach(p => { if (p === s.abs || p.startsWith(s.abs + '/')) delete this.fs[p]; });
    });
    return r.done(code);
  },
  chmod(args) {
    const [mode, ...files] = args;
    if (!mode || !files.length) return { err: 'chmod: missing operand\n', code: 1 };
    const r = R(); let code = 0;
    files.forEach(f => {
      const s = this.stat(f);
      if (s.err) { r.e(`chmod: cannot access '${f}': ${ERRMSG[s.err]}\n`); code = 1; return; }
      if (/^[0-7]{1,4}$/.test(mode)) { s.node.mode = parseInt(mode, 8) & 0o777; return; }
      const m = mode.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
      if (!m) { r.e(`chmod: invalid mode: '${mode}'\n`); code = 1; return; }
      const who = m[1] || 'a', bits = { r: 4, w: 2, x: 1 };
      let mask = 0;
      for (const w of who === 'a' ? 'ugo' : who) for (const p of m[3]) mask |= bits[p] << ({ u: 6, g: 3, o: 0 }[w]);
      if (m[2] === '+') s.node.mode |= mask;
      else if (m[2] === '-') s.node.mode &= ~mask;
      else { let clear = 0; for (const w of who === 'a' ? 'ugo' : who) clear |= 7 << ({ u: 6, g: 3, o: 0 }[w]); s.node.mode = (s.node.mode & ~clear) | mask; }
    });
    return r.done(code);
  },
  umask(args) {
    if (!args.length) return { out: '0' + this.st.umask.toString(8).padStart(3, '0') + '\n' };
    if (!/^[0-7]{1,4}$/.test(args[0])) return { err: `bash: umask: ${args[0]}: octal number out of range\n`, code: 1 };
    this.st.umask = parseInt(args[0], 8) & 0o777;
    return {};
  },
  gcc(args) {
    let outName = 'a.out';
    const srcs = [], flags = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '-o') { outName = args[++i]; if (!outName) return { err: "gcc: error: missing filename after '-o'\n", code: 1 }; }
      else if (a.startsWith('-')) flags.push(a);
      else srcs.push(a);
    }
    if (!srcs.length) return { err: 'gcc: fatal error: no input files\ncompilation terminated.\n', code: 1 };
    if (srcs.length > 1) return { hint: L(['Simulator: compile one .c file at a time.', 'المحاكي: ترجم ملف .c واحدًا في كل مرة.']), code: 1 };
    const src = srcs[0];
    const x = this.openRead(src);
    if (x.err) return { err: `cc1: fatal error: ${src}: ${ERRMSG[x.err]}\ncompilation terminated.\n`, code: 1 };
    if (x.node.type === 'dir') return { err: `cc1: fatal error: ${src}: Is a directory\ncompilation terminated.\n`, code: 1 };
    if (!src.endsWith('.c')) return { err: `/usr/bin/ld: ${src}: file format not recognized; treating as linker script\ncollect2: error: ld returned 1 exit status\n`, code: 1 };
    const prog = x.node.compiles;
    if (!prog || x.node.content !== x.node.original) {
      return { code: 1, hint: L(['Simulator: only the original TP source files can be compiled here. To compile your own code, use real Linux / WSL (see “Where to test”).',
                                 'المحاكي: لا يمكن هنا ترجمة إلا ملفات الـ TP الأصلية. لترجمة شيفرتك الخاصة استعمل Linux حقيقي / WSL (انظر «أين أجرّب برامجي؟»).']) };
    }
    if (outName === src) return { err: `gcc: fatal error: input file '${src}' is the same as output file\ncompilation terminated.\n`, code: 1 };
    let err = '';
    if (prog === 'hello1' && flags.some(f => /^-W(all|main|pedantic)$|^-pedantic$/.test(f))) {
      err = `${basename(src)}: In function 'main':\n${basename(src)}:3:6: warning: return type of 'main' is not 'int' [-Wmain]\n    3 | void main(void){\n      |      ^~~~\n`;
    }
    const w = this.openWrite(outName, { trunc: true, mode: 0o777 });
    if (w.err) return { err: `/usr/bin/ld: cannot open output file ${outName}: ${ERRMSG[w.err]}\ncollect2: error: ld returned 1 exit status\n`, code: 1 };
    Object.assign(w.node, { prog, content: '\u007fELF (binary executable — not text)\n', size: 15960 + (prog.length * 97) % 800, mode: 0o777 & ~this.st.umask });
    return { err, code: 0 };
  }
};
PROG_BUILTINS.cc = PROG_BUILTINS.gcc;

function createProgSim(el, opts, key) {
  const st = WIDGET_STATE[key] || (WIDGET_STATE[key] = newProgState(opts.cwd));
  const sim = new ProgSim(st);
  el.innerHTML = `<div class="widget-title">🖥️ ${L(['Practice terminal', 'طرفية التدريب'])} <span class="badge">${L(['simulated Linux', 'Linux محاكى'])}</span></div>
    <p style="margin:0 0 4px">${L(['Click a command to run it, or type your own and press Enter (↑/↓ = history). Type <code>help</code> for the list.',
                                   'اضغط على أمر لتشغيله، أو اكتب أمرك واضغط Enter (↑/↓ = السجل). اكتب <code>help</code> لعرض القائمة.'])}</p>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost reset" style="flex:0 0 auto">↺ ${L(['Reset files', 'إعادة ضبط الملفات'])}</button></div>`;
  const welcome = () => term.print(L(['Welcome! This is a simulated Linux terminal (nothing runs on your computer). Try: ls', 'مرحبًا! هذه طرفية Linux محاكاة (لا شيء يُنفَّذ على حاسوبك). جرّب: ls']), 'hint');
  const term = makeTerminal(el, { title: 'student@sys02: bash (simulated)', chips: opts.chips, state: st, prompt: () => sim.prompt(), onCommand: (line, t) => sim.exec(line, t) });
  if (!st.lines.length) welcome();
  $('.reset', el).addEventListener('click', () => {
    const fresh = newProgState(opts.cwd);
    st.fs = fresh.fs; st.cwd = fresh.cwd; st.umask = fresh.umask; st.status = 0;
    term.clear(); welcome(); term.refresh();
  });
}

/* ----- 7.4 Virtual USB disk simulator for TP3 ----- */
const DISK_SIZE = 1000;                 // MiB
const SECT = 2048;                      // sectors per MiB
const TYPE_NAMES = { '83': 'Linux', '5': 'Extended', 'f': "W95 Ext'd (LBA)", 'b': 'W95 FAT32', 'c': 'W95 FAT32 (LBA)', 'e': 'W95 FAT16 (LBA)', '7': 'HPFS/NTFS/exFAT', '82': 'Linux swap / Solaris', '0': 'Empty' };
const SYS_MOUNTS = [
  'sysfs on /sys type sysfs (rw,nosuid,nodev,noexec,relatime)',
  'proc on /proc type proc (rw,nosuid,nodev,noexec,relatime)',
  'udev on /dev type devtmpfs (rw,nosuid,relatime,size=3985340k,nr_inodes=996335,mode=755)',
  'tmpfs on /run type tmpfs (rw,nosuid,nodev,noexec,relatime,size=803516k,mode=755)',
  '/dev/sda2 on / type ext4 (rw,relatime,errors=remount-ro)',
  '/dev/sda1 on /boot/efi type vfat (rw,relatime,fmask=0077,dmask=0077,codepage=437,iocharset=iso8859-1,shortname=mixed,errors=remount-ro)',
  'tmpfs on /run/user/1000 type tmpfs (rw,nosuid,nodev,relatime,size=803512k,mode=700,uid=1000,gid=1000)'
];
const randHex = n => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

function newDiskState() {
  return {
    root: false, cwd: HOME,
    usb: {
      inserted: true, nextUid: 2, diskId: '0x' + randHex(8),
      parts: [{ uid: 1, num: 1, kind: 'p', start: 1, size: 999, id: 'c', fs: 'vfat', label: 'MYUSB', uuid: '1A2B-3C4D', journal: 0, files: { 'cours.pdf': '%PDF-1.4 (fake pdf)\n', 'photo.jpg': '(binary image)\n' } }]
    },
    mounts: [{ uid: 1, dir: '/media/student/MYUSB', auto: true }],
    dirs: { '/': {}, '/home': {}, [HOME]: { 'notes.txt': 'Bonjour SYS02\n' }, '/root': {}, '/media': {}, '/media/student': {}, '/media/student/MYUSB': {}, '/mnt': {}, '/tmp': {}, '/boot': {}, '/boot/efi': {}, '/dev': {} },
    fdisk: null, lines: [], hist: [], hi: 0
  };
}

class DiskSim {
  constructor(st, redraw) { this.st = st; this.redraw = redraw; }
  home() { return this.st.root ? '/root' : HOME; }
  prompt() {
    const st = this.st;
    if (st.fdisk) return st.fdisk.ask ? st.fdisk.ask.prompt : 'Command (m for help): ';
    const h = this.home();
    const short = st.cwd === h ? '~' : st.cwd.startsWith(h + '/') ? '~' + st.cwd.slice(h.length) : st.cwd;
    return st.root ? `root@sys02:${short}# ` : `student@sys02:${short}$ `;
  }
  abs(p) { return normPath(p, this.st.cwd, this.home()); }
  partByUid(uid) { return this.st.usb.parts.find(p => p.uid === uid); }
  dev(p) { return '/dev/sdz' + p.num; }
  findPart(devPath) {
    const m = /^\/dev\/sdz(\d+)$/.exec(devPath || '');
    if (!m || !this.st.usb.inserted) return null;
    return this.st.usb.parts.find(p => p.num === +m[1]) || null;
  }
  mountOfPart(p) { return this.st.mounts.find(m => m.uid === p.uid); }
  mountAtDir(dir) { return this.st.mounts.find(m => m.dir === dir); }
  isDir(a) {
    if (this.st.dirs[a]) return true;
    const m = this.st.mounts.find(mm => a === mm.dir + '/lost+found');
    return !!(m && this.partByUid(m.uid).fs.startsWith('ext'));
  }
  /* files visible in a directory (mounted filesystem OR local folder) */
  listing(a) {
    const m = this.mountAtDir(a);
    if (m) {
      const p = this.partByUid(m.uid);
      const names = Object.keys(p.files).map(n => [n, 'file', p.files[n]]);
      if (p.fs.startsWith('ext')) names.unshift(['lost+found', 'dir', '']);
      return { names, fs: p.fs };
    }
    if (a === '/dev') {
      const devs = ['sda', 'sda1', 'sda2'];
      if (this.st.usb.inserted) devs.push('sdz', ...this.st.usb.parts.map(p => 'sdz' + p.num));
      return { names: devs.map(d => [d, 'dev', '']), fs: 'devtmpfs' };
    }
    if (this.st.mounts.some(mm => a === mm.dir + '/lost+found')) return { names: [], fs: 'ext' };
    const pre = a === '/' ? '/' : a + '/';
    const sub = Object.keys(this.st.dirs).filter(d => d !== a && d.startsWith(pre) && !d.slice(pre.length).includes('/')).map(d => [d.slice(pre.length), 'dir', '']);
    const files = Object.keys(this.st.dirs[a] || {}).map(n => [n, 'file', this.st.dirs[a][n]]);
    return { names: sub.concat(files), fs: 'ext4' };
  }
  fileStore(dirAbs) {              // where a file created in dirAbs is stored
    const m = this.mountAtDir(dirAbs);
    if (m) return this.partByUid(m.uid).files;
    return this.st.dirs[dirAbs] || null;
  }
  canWrite(dirAbs, priv) { return priv || dirAbs === HOME || dirAbs.startsWith(HOME + '/') || dirAbs === '/tmp'; }
  writeFile(path, content, append, priv) {
    const a = this.abs(path), d = dirname(a), name = basename(a);
    if (this.isDir(a)) return 'EISDIR';
    const store = this.fileStore(d);
    if (!store) return 'ENOENT';
    if (!this.canWrite(d, priv)) return 'EACCES';
    store[name] = (append && store[name] ? store[name] : '') + content;
    return null;
  }
  readFile(path) {
    const a = this.abs(path);
    if (this.isDir(a)) return { err: 'EISDIR' };
    const store = this.fileStore(dirname(a));
    if (!store || !(basename(a) in store)) return { err: 'ENOENT' };
    return { content: store[basename(a)] };
  }

  /* ---------- one line typed by the user ---------- */
  exec(raw, t) {
    const st = this.st;
    if (st.fdisk) { this.fdiskInput(raw.trim(), t); this.redraw(); return; }
    const line = raw.trim();
    if (!line) return;
    const sp = shellSplit(line);
    if (sp.error) { t.print('bash: ' + sp.error, 'err'); return; }
    // split on pipes: only "| grep" and "| head" are supported
    const segs = [[]];
    sp.tokens.forEach(x => { if (typeof x === 'object' && x.op === '|') segs.push([]); else segs[segs.length - 1].push(x); });
    let toks = segs[0];
    let redir = null;
    const ri = toks.findIndex(x => typeof x === 'object');
    if (ri >= 0) {
      if (typeof toks[ri + 1] !== 'string') { t.print("bash: syntax error near unexpected token `newline'", 'err'); return; }
      redir = { append: toks[ri].op === '>>', path: toks[ri + 1] };
      toks = toks.slice(0, ri).concat(toks.slice(ri + 2));
    }
    toks = toks.map(x => (x === '~' || x.startsWith('~/')) ? this.home() + x.slice(1) : x);
    if (!toks.length) return;
    // the redirection is opened by the user's shell (NOT by sudo)
    if (redir) {
      const a = this.abs(redir.path);
      if (!this.fileStore(dirname(a))) { t.print(`bash: ${redir.path}: No such file or directory`, 'err'); return; }
      if (!this.canWrite(dirname(a), st.root)) {
        t.print(`bash: ${redir.path}: Permission denied`, 'err');
        t.print(L(['Tip: the > redirection is done by YOUR shell, not by sudo. Become root first with: sudo -i',
                   'نصيحة: إعادة التوجيه > ينفّذها الـ shell الخاص بك وليس sudo. كن root أولًا بالأمر: sudo -i']), 'hint');
        return;
      }
    }
    let res = this.run(toks, st.root);
    if (res.clear) { t.clear(); this.redraw(); return; }
    if (res.fdiskStart) { this.fdiskStart(t); this.redraw(); return; }   // enter interactive fdisk
    // pipes
    for (const seg of segs.slice(1)) {
      const [c, ...a] = seg.filter(x => typeof x === 'string');
      const seq = res.seq || [['o', res.out || ''], ['e', res.err || '']];
      const outText = seq.filter(s => s[0] === 'o').map(s => s[1]).join('');
      const errs = seq.filter(s => s[0] === 'e');
      let lines = outText.split('\n');
      if (outText.endsWith('\n')) lines.pop();
      if (c === 'grep') {
        const ci = a.includes('-i'); const pat = a.filter(x => x !== '-i')[0] || '';
        lines = lines.filter(l => ci ? l.toLowerCase().includes(pat.toLowerCase()) : l.includes(pat));
      } else if (c === 'head') {
        const n = a.includes('-n') ? +a[a.indexOf('-n') + 1] : 10;
        lines = lines.slice(0, n || 10);
      } else {
        t.print(L(['Simulator: only “| grep” and “| head” are supported after a pipe.', 'المحاكي: بعد الأنبوب لا يُدعم إلا «| grep» و«| head».']), 'hint');
        return;
      }
      res = { seq: errs.concat([['o', lines.length ? lines.join('\n') + '\n' : '']]), code: res.code, hint: res.hint };
    }
    if (redir) {
      const seq = res.seq || [['o', res.out || ''], ['e', res.err || '']];
      const text = seq.filter(s => s[0] === 'o').map(s => s[1]).join('');
      const e = this.writeFile(redir.path, text, redir.append, true);
      if (e) t.print(`bash: ${redir.path}: ${ERRMSG[e]}`, 'err');
      seq.filter(s => s[0] === 'e' && s[1]).forEach(s => t.print(s[1].replace(/\n$/, ''), 'err'));
      if (res.hint) t.print(res.hint, 'hint');
    } else printResult(t, res);
    this.redraw();
  }

  run(toks, priv) {
    const [cmd, ...args] = toks;
    if (cmd === 'sudo') {
      if (!args.length) return { err: 'usage: sudo command\n' };
      if (args[0] === '-i' || args[0] === 'su' || args[0] === '-s') {
        this.st.root = true; this.st.cwd = '/root';
        return { hint: L(['You are now root (prompt ends with #). Type exit to go back.', 'أنت الآن root (المِحَث ينتهي بـ #). اكتب exit للرجوع.']) };
      }
      return this.run(args, true);
    }
    const name = (cmd.startsWith('mkfs') || cmd === 'mke2fs') ? 'mkfs' : cmd;
    const fn = Object.prototype.hasOwnProperty.call(DISK_CMDS, name) ? DISK_CMDS[name] : null;
    if (!fn) return { err: `${cmd}: command not found\n`, hint: L(['Type help to see the commands of this simulator.', 'اكتب help لعرض أوامر هذا المحاكي.']) };
    return fn.call(this, args, priv, cmd);
  }

  /* ---------- printing helpers ---------- */
  fmtMiB(m) { return m >= 1024 ? (m / 1024).toFixed(1) + 'G' : m + 'M'; }
  tableLines(parts) {
    const rows = [['Device', 'Boot', 'Start', 'End', 'Sectors', 'Size', 'Id', 'Type']];
    [...parts].sort((a, b) => a.num - b.num).forEach(p => {
      const start = p.start * SECT, sectors = p.size * SECT, end = start + sectors - 1;
      rows.push(['/dev/sdz' + p.num, '', String(start), String(end), String(sectors), this.fmtMiB(p.size), p.id, TYPE_NAMES[p.id] || 'Unknown']);
    });
    const w = rows[0].map((_, i) => Math.max(...rows.map(r => r[i].length)));
    return rows.map(r => r.map((c, i) => (i === 0 || i === 7 ? c.padEnd(w[i]) : c.padStart(w[i]))).join(' ').trimEnd());
  }
  fdiskHeader(parts) {
    const lines = [`Disk /dev/sdz: ${DISK_SIZE} MiB, ${DISK_SIZE * 1048576} bytes, ${DISK_SIZE * SECT} sectors`,
      'Disk model: Virtual USB (SIM)', 'Units: sectors of 1 * 512 = 512 bytes', 'Sector size (logical/physical): 512 bytes / 512 bytes',
      'I/O size (minimum/optimal): 512 bytes / 512 bytes', 'Disklabel type: dos', `Disk identifier: ${this.st.usb.diskId}`];
    if (parts.length) lines.push('', ...this.tableLines(parts));
    return lines.join('\n');
  }

  /* ---------- fdisk interactive mode ---------- */
  fdiskStart(t) {
    const fd = { work: JSON.parse(JSON.stringify(this.st.usb.parts)), ask: null };
    this.st.fdisk = fd;
    t.print('\nWelcome to fdisk (util-linux 2.39 - SIMULATED).\nChanges will remain in memory only, until you decide to write them.\nBe careful before using the write command.\n');
    if (this.st.mounts.length) t.print('This disk is currently in use - repartitioning is probably a bad idea.\nIt\'s recommended to umount all file systems, and swapoff all swap\npartitions on this disk.\n', 'warn');
  }
  fdiskInput(v, t) {
    const fd = this.st.fdisk;
    if (fd.ask) { const a = fd.ask; fd.ask = null; a.handle(v, t); return; }
    if (!v) return;
    const work = fd.work;
    switch (v) {
      case 'm':
        t.print(`\nHelp:\n\n  DOS (MBR)\n   a   toggle a bootable flag\n\n  Generic\n   d   delete a partition\n   F   list free unpartitioned space\n   l   list known partition types\n   n   add a new partition\n   p   print the partition table\n   t   change a partition type\n\n  Misc\n   m   print this menu\n\n  Save & Exit\n   w   write table to disk and exit\n   q   quit without saving changes\n\n  Create a new label\n   o   create a new empty DOS partition table\n`);
        break;
      case 'p': t.print('\n' + this.fdiskHeader(work) + '\n'); break;
      case 'l': case 'L': t.print(this.typeList()); break;
      case 'F': {
        const g = this.gapsPrimary(work);
        t.print(`Unpartitioned space /dev/sdz: ${g.reduce((s, x) => s + x.size, 0)} MiB\n\n` + g.map(x => `${x.start * SECT} ${(x.start + x.size) * SECT - 1} ${x.size * SECT} ${x.size}M`).join('\n'));
        break;
      }
      case 'o': fd.work = []; this.st.usb.diskId = '0x' + randHex(8); t.print(`Created a new DOS (MBR) disklabel with disk identifier ${this.st.usb.diskId}.`); break;
      case 'd': this.fdiskDelete(t); break;
      case 'n': this.fdiskNew(t); break;
      case 't': this.fdiskType(t); break;
      case 'a': t.print(L(['(simulator) the bootable flag is not needed in this TP.', '(المحاكي) راية الإقلاع غير مطلوبة في هذا الـ TP.']), 'hint'); break;
      case 'w': this.fdiskWrite(t); break;
      case 'q': this.st.fdisk = null; t.print(L(['(Quit without saving: the disk was not changed.)', '(خروج بدون حفظ: لم يتغير القرص.)']), 'hint'); break;
      default: t.print(`${v}: unknown command`, 'err');
    }
  }
  ask(prompt, handle, pre) { this.st.fdisk.ask = { prompt, handle }; }
  typeList() {
    return Object.entries(TYPE_NAMES).map(([k, v]) => `${k.padStart(2)}  ${v}`).join('\n');
  }
  gaps(occupied, from, to) {
    const res = []; let cur = from;
    [...occupied].sort((a, b) => a.start - b.start).forEach(o => {
      if (o.start > cur) res.push({ start: cur, size: o.start - cur });
      cur = Math.max(cur, o.start + o.size);
    });
    if (to > cur) res.push({ start: cur, size: to - cur });
    return res.filter(g => g.size >= 1);
  }
  gapsPrimary(work) { return this.gaps(work.filter(p => p.kind !== 'l'), 1, DISK_SIZE); }
  gapsLogical(work) {
    const ext = work.find(p => p.kind === 'e');
    if (!ext) return [];
    const occ = work.filter(p => p.kind === 'l').map(l => ({ start: l.start - 1, size: l.size + 1 }));   // 1 MiB for each EBR
    return this.gaps(occ, ext.start, ext.start + ext.size).filter(g => g.size >= 2);
  }
  fdiskNew(t) {
    const work = this.st.fdisk.work;
    const ext = work.find(p => p.kind === 'e');
    const prim = work.filter(p => p.kind !== 'l');
    const pFree = this.gapsPrimary(work), lFree = this.gapsLogical(work);
    if (!pFree.length && !lFree.length) { t.print('No free sectors available.', 'err'); return; }
    const pre = `Partition type\n   p   primary (${prim.filter(p => p.kind === 'p').length} primary, ${ext ? 1 : 0} extended, ${4 - prim.length} free)\n   ${ext ? 'l   logical (numbered from 5)' : 'e   extended (container for logical partitions)'}`;
    t.print(pre);
    this.ask('Select (default p): ', (v, tt) => {
      const c = (v || 'p').toLowerCase();
      if (c === 'p' || (c === 'e' && !ext)) {
        if (prim.length >= 4) { tt.print('The maximum number of partitions has been created.', 'err'); return; }
        if (!pFree.length) { tt.print('No free sectors available.', 'err'); return; }
        const used = prim.map(p => p.num);
        const free = [1, 2, 3, 4].filter(n => !used.includes(n));
        const askNum = () => this.ask(`Partition number (${free.join(',')}, default ${free[0]}): `, (nv, t2) => {
          const num = nv ? parseInt(nv, 10) : free[0];
          if (!free.includes(num)) { t2.print('Value out of range.', 'err'); askNum(); return; }
          this.askSectors(t2, pFree[0], c, num);
        });
        askNum();
      } else if (c === 'l' && ext) {
        if (!lFree.length) { tt.print('No free sectors available.', 'err'); return; }
        const num = 5 + work.filter(p => p.kind === 'l').length;
        tt.print(`Adding logical partition ${num}`);
        this.askSectors(tt, lFree[0], 'l', num);
      } else {
        tt.print(`Invalid partition type \`${v}'`, 'err');
        this.fdiskNew(tt);
      }
    });
  }
  askSectors(t, gap, kind, num) {
    const firstMiB = kind === 'l' ? gap.start + 1 : gap.start;
    const maxEnd = gap.start + gap.size;               // exclusive, in MiB
    const fS = firstMiB * SECT, lS = maxEnd * SECT - 1;
    const askLast = (startMiB) => this.ask(`Last sector, +/-sectors or +/-size{K,M,G,T,P} (${startMiB * SECT}-${lS}, default ${lS}): `, (v, t2) => {
      let size;
      const m = /^\+(\d+(?:\.\d+)?)\s*([KMGTP])(i?B)?$/i.exec(v);
      if (!v) size = maxEnd - startMiB;
      else if (m) size = Math.ceil(parseFloat(m[1]) * ({ K: 1 / 1024, M: 1, G: 1024, T: 1048576, P: 1073741824 }[m[2].toUpperCase()]));
      else if (/^\+\d+$/.test(v)) size = Math.ceil(parseInt(v.slice(1), 10) / SECT);
      else if (/^\d+$/.test(v)) size = Math.floor((parseInt(v, 10) + 1) / SECT) - startMiB;
      if (!size || size < 1 || startMiB + size > maxEnd) { t2.print('Value out of range.', 'err'); askLast(startMiB); return; }
      const id = kind === 'e' ? '5' : '83';
      const work = this.st.fdisk.work;
      work.push({ uid: this.st.usb.nextUid++, num, kind, start: startMiB, size, id, fs: null, label: '', uuid: '', journal: 0, files: {} });
      work.sort((a, b) => a.num - b.num);
      t2.print(`\nCreated a new partition ${num} of type '${TYPE_NAMES[id]}' and of size ${size >= 1024 ? (size / 1024).toFixed(1) + ' GiB' : size + ' MiB'}.\n`, 'ok');
    });
    const askFirst = () => this.ask(`First sector (${fS}-${lS}, default ${fS}): `, (v, t2) => {
      if (!v) { askLast(firstMiB); return; }
      const n = parseInt(v, 10);
      if (!/^\d+$/.test(v) || n < fS || n > lS - SECT) { t2.print('Value out of range.', 'err'); askFirst(); return; }
      askLast(Math.ceil(n / SECT));
    });
    askFirst();
  }
  fdiskDelete(t) {
    const work = this.st.fdisk.work;
    if (!work.length) { t.print('No partition is defined yet!', 'err'); return; }
    const nums = work.map(p => p.num).sort((a, b) => a - b);
    const del = (num, tt) => {
      const p = work.find(x => x.num === num);
      const remove = x => work.splice(work.indexOf(x), 1);
      if (p.kind === 'e') work.filter(x => x.kind === 'l').forEach(remove);
      remove(p);
      work.filter(x => x.kind === 'l').sort((a, b) => a.start - b.start).forEach((l, i) => { l.num = 5 + i; });   // logical partitions are renumbered
      tt.print(`Partition ${num} has been deleted.`, 'ok');
    };
    if (nums.length === 1) { t.print(`Selected partition ${nums[0]}`); del(nums[0], t); return; }
    const askD = () => this.ask(`Partition number (${nums.join(',')}, default ${nums[nums.length - 1]}): `, (v, tt) => {
      const n = v ? parseInt(v, 10) : nums[nums.length - 1];
      if (!nums.includes(n)) { tt.print('Value out of range.', 'err'); askD(); return; }
      del(n, tt);
    });
    askD();
  }
  fdiskType(t) {
    const work = this.st.fdisk.work;
    if (!work.length) { t.print('No partition is defined yet!', 'err'); return; }
    const nums = work.map(p => p.num).sort((a, b) => a - b);
    const askCode = (p) => this.ask('Hex code or alias (type L to list all): ', (v, tt) => {
      if (v === 'L' || v === 'l') { tt.print(this.typeList()); askCode(p); return; }
      const code = v.toLowerCase().replace(/^0x/, '');
      if (!TYPE_NAMES[code]) { tt.print(`Failed to parse '${v}' partition type.`, 'err'); askCode(p); return; }
      const old = TYPE_NAMES[p.id]; p.id = code;
      tt.print(`Changed type of partition '${old}' to '${TYPE_NAMES[code]}'.`, 'ok');
      if (code === 'c' || code === 'b') tt.print(L(['Remember: t only changes the label of the partition. Create the FAT32 filesystem later with mkfs.vfat -F 32.', 'تذكّر: t يغيّر فقط معرّف القسم. أنشئ نظام الملفات FAT32 لاحقًا بـ mkfs.vfat -F 32.']), 'hint');
    });
    if (nums.length === 1) { t.print(`Selected partition ${nums[0]}`); askCode(work[0]); return; }
    const askP = () => this.ask(`Partition number (${nums.join(',')}, default ${nums[nums.length - 1]}): `, (v, tt) => {
      const n = v ? parseInt(v, 10) : nums[nums.length - 1];
      const p = work.find(x => x.num === n);
      if (!p) { tt.print('Value out of range.', 'err'); askP(); return; }
      askCode(p);
    });
    askP();
  }
  fdiskWrite(t) {
    const st = this.st, work = st.fdisk.work;
    const busy = st.mounts.length > 0;
    st.usb.parts = work;
    st.mounts = st.mounts.filter(m => work.some(p => p.uid === m.uid));
    st.fdisk = null;
    t.print('The partition table has been altered.', 'ok');
    if (busy) t.print('Calling ioctl() to re-read partition table.\nRe-reading the partition table failed.: Device or resource busy\nThe kernel still uses the old table. Unmount everything before writing a partition table!', 'warn');
    else t.print('Calling ioctl() to re-read partition table.\nSyncing disks.');
  }

  /* ---------- buttons: insert / remove the USB key ---------- */
  removeUsb(t) {
    const st = this.st;
    if (!st.usb.inserted) return;
    if (st.fdisk) { st.fdisk = null; }
    if (st.mounts.length) t.print(L(['⚠ The key was removed while mounted! Unwritten data could be lost. Always umount before removing.', '⚠ نُزع المفتاح وهو مركَّب! قد تضيع بيانات لم تُكتب. افكك التركيب دائمًا قبل النزع.']), 'warn');
    st.mounts = [];
    st.usb.inserted = false;
    t.print(L(['[kernel] usb 1-1: USB disconnect — /dev/sdz is gone.', '[kernel] usb 1-1: USB disconnect — اختفى /dev/sdz.']), 'hint');
  }
  insertUsb(t) {
    const st = this.st;
    if (st.usb.inserted) return;
    st.usb.inserted = true;
    t.print(`[kernel] usb 1-1: new high-speed USB device\n[kernel] sd 6:0:0:0: [sdz] ${DISK_SIZE * SECT} 512-byte logical blocks: (1.05 GB/${DISK_SIZE} MiB)\n[kernel]  sdz: ${st.usb.parts.map(p => 'sdz' + p.num).join(' ')}`, 'hint');
    st.usb.parts.filter(p => p.fs).forEach(p => {   // the desktop mounts the key automatically
      const name = p.label || p.uuid;
      const dir = '/media/student/' + name;
      if (!st.dirs[dir]) st.dirs[dir] = {};
      if (!this.mountAtDir(dir)) { st.mounts.push({ uid: p.uid, dir, auto: true }); t.print(L([`(desktop) automatically mounted /dev/sdz${p.num} on ${dir}`, `(سطح المكتب) رُكِّب /dev/sdz${p.num} تلقائيًا على ${dir}`]), 'hint'); }
    });
  }
}

/* commands of the disk simulator ("this" = the DiskSim) */
const NEED_ROOT = (cmd) => ({ err: `${cmd}: Permission denied\n`, hint: L(['This command needs root: run it with sudo, or become root with sudo -i.', 'هذا الأمر يحتاج صلاحيات root: نفّذه بـ sudo، أو كن root بالأمر sudo -i.']), code: 1 });
const DISK_CMDS = {
  help() {
    return { out: L([
`Commands of the virtual USB simulator (/dev/sdz = fake 1000 MiB key):
  sudo -i | exit        become root / go back to the normal user
  mount                 list mounted filesystems      mount [-t vfat|ext2|ext3] DEV DIR
  umount DEV|DIR        unmount                       lsblk [-f]   blkid   df -h
  fdisk -l              list partition tables         fdisk /dev/sdz  (m p d n t w q)
  mkfs -t TYPE [-L LABEL] DEV   mkfs.ext2 / mkfs.ext3 [-L LABEL] DEV   mkfs.vfat [-F 32] [-n LABEL] DEV
  dumpe2fs [-h] DEV     ext2/ext3 details (pipe to "| grep -i journal")
  mkdir [-p] DIR   cd DIR   pwd   ls [-l] [DIR]   cat F   touch F   echo TEXT > F   cal [> F]   rm F   clear
Buttons above: insert / remove the USB key, reset everything.`,
`أوامر محاكي مفتاح USB الافتراضي (/dev/sdz = مفتاح وهمي بحجم 1000 MiB):
  sudo -i | exit        كن root / عد إلى المستخدم العادي
  mount                 عرض أنظمة الملفات المركّبة    mount [-t vfat|ext2|ext3] DEV DIR
  umount DEV|DIR        فك التركيب                    lsblk [-f]   blkid   df -h
  fdisk -l              عرض جداول الأقسام             fdisk /dev/sdz  (m p d n t w q)
  mkfs -t TYPE [-L LABEL] DEV   mkfs.ext2 / mkfs.ext3 [-L LABEL] DEV   mkfs.vfat [-F 32] [-n LABEL] DEV
  dumpe2fs [-h] DEV     تفاصيل ext2/ext3 (مع "| grep -i journal")
  mkdir [-p] DIR   cd DIR   pwd   ls [-l] [DIR]   cat F   touch F   echo TEXT > F   cal [> F]   rm F   clear
الأزرار في الأعلى: إدخال / نزع مفتاح USB، وإعادة ضبط كل شيء.`]) };
  },
  clear() { return { clear: true }; },
  whoami() { return { out: (this.st.root ? 'root' : 'student') + '\n' }; },
  pwd() { return { out: this.st.cwd + '\n' }; },
  exit() {
    if (!this.st.root) return { hint: L(['You are already the normal user.', 'أنت أصلًا المستخدم العادي.']) };
    this.st.root = false;
    if (!this.st.cwd.startsWith(HOME)) this.st.cwd = HOME;
    return { out: 'logout\n' };
  },
  echo(args) { return { out: args.join(' ') + '\n' }; },
  cal() {
    const d = new Date(), y = d.getFullYear(), mo = d.getMonth();
    const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const title = `${names[mo]} ${y}`;
    let s = ' '.repeat(Math.floor((20 - title.length) / 2)) + title + '\nSu Mo Tu We Th Fr Sa\n';
    const first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
    let line = '   '.repeat(first);
    for (let day = 1; day <= days; day++) {
      line += String(day).padStart(2) + ' ';
      if ((first + day) % 7 === 0) { s += line.trimEnd() + '\n'; line = ''; }
    }
    if (line) s += line.trimEnd() + '\n';
    return { out: s };
  },
  cd(args) {
    const p = args[0] || this.home();
    const a = this.abs(p);
    if (!this.isDir(a)) return { err: `bash: cd: ${p}: No such file or directory\n`, code: 1 };
    if (a === '/root' && !this.st.root) return { err: `bash: cd: ${p}: Permission denied\n`, code: 1 };
    this.st.cwd = a;
    return {};
  },
  ls(args) {
    const long = args.some(a => /^-\w*l/.test(a));
    let paths = args.filter(a => !a.startsWith('-'));
    if (!paths.length) paths = ['.'];
    const r = R(); let code = 0;
    paths.forEach((p, i) => {
      const a = this.abs(p);
      if (!this.isDir(a)) {
        const f = this.readFile(p);
        if (f.err) { r.e(`ls: cannot access '${p}': No such file or directory\n`); code = 2; return; }
        r.o((long ? `-rw-r--r-- 1 root root ${utf8(f.content).length} ${fmtDate(Date.now())} ` : '') + p + '\n');
        return;
      }
      if (paths.length > 1) r.o((i ? '\n' : '') + p + ':\n');
      const { names, fs } = this.listing(a);
      const sorted = names.slice().sort((x, y) => x[0].localeCompare(y[0]));
      if (long) {
        r.o(`total ${sorted.length * 4}\n`);
        sorted.forEach(([n, type, content]) => {
          const perm = type === 'dir' ? (n === 'lost+found' ? 'drwx------' : 'drwxr-xr-x') : type === 'dev' ? 'brw-rw----' : (fs === 'vfat' ? '-rwxr-xr-x' : '-rw-r--r--');
          const own = a.startsWith(HOME) ? 'student student' : (type === 'dev' ? 'root disk' : 'root root');
          const size = type === 'dir' ? (n === 'lost+found' ? 16384 : 4096) : type === 'dev' ? '8,' : utf8(content).length;
          r.o(`${perm} ${type === 'dir' ? 2 : 1} ${own} ${String(size).padStart(5)} ${fmtDate(Date.now() - 60000)} ${n}\n`);
        });
      } else if (sorted.length) r.o(sorted.map(x => x[0]).join('  ') + '\n');
    });
    return r.done(code);
  },
  cat(args) {
    const r = R(); let code = 0;
    args.forEach(f => {
      const x = this.readFile(f);
      if (x.err) { r.e(`cat: ${f}: ${ERRMSG[x.err]}\n`); code = 1; } else r.o(x.content);
    });
    return r.done(code);
  },
  touch(args, priv) {
    const r = R(); let code = 0;
    args.forEach(f => {
      const x = this.readFile(f);
      if (!x.err) return;
      const e = this.writeFile(f, '', false, priv);
      if (e) { r.e(`touch: cannot touch '${f}': ${ERRMSG[e]}\n`); code = 1; }
    });
    return r.done(code);
  },
  rm(args, priv) {
    const r = R(); let code = 0;
    args.filter(a => !a.startsWith('-')).forEach(f => {
      const a = this.abs(f), d = dirname(a), store = this.fileStore(d);
      if (!store || !(basename(a) in store)) { r.e(`rm: cannot remove '${f}': No such file or directory\n`); code = 1; return; }
      if (!this.canWrite(d, priv)) { r.e(`rm: cannot remove '${f}': Permission denied\n`); code = 1; return; }
      delete store[basename(a)];
    });
    return r.done(code);
  },
  mkdir(args, priv) {
    const parents = args.includes('-p');
    const r = R(); let code = 0;
    args.filter(a => a !== '-p').forEach(d => {
      const a = this.abs(d);
      if (this.isDir(a)) { if (!parents) { r.e(`mkdir: cannot create directory '${d}': File exists\n`); code = 1; } return; }
      if (!this.st.dirs[dirname(a)] && !parents) { r.e(`mkdir: cannot create directory '${d}': No such file or directory\n`); code = 1; return; }
      if (this.mountAtDir(dirname(a))) { r.e(L([`mkdir: (simulator) folders inside a mounted filesystem are not simulated; use files.\n`, `mkdir: (المحاكي) المجلدات داخل نظام ملفات مركّب غير مدعومة؛ استعمل ملفات.\n`])); code = 1; return; }
      if (!this.canWrite(dirname(a), priv)) { r.e(`mkdir: cannot create directory '${d}': Permission denied\n`); code = 1; return; }
      let p = a; const chain = [];
      while (!this.st.dirs[p]) { chain.unshift(p); p = dirname(p); }
      chain.forEach(c => { this.st.dirs[c] = {}; });
    });
    return r.done(code);
  },
  lsblk(args) {
    const f = args.includes('-f');
    const usb = this.st.usb;
    const mp = p => { const m = this.mountOfPart(p); return m ? m.dir : ''; };
    const rows = [];
    if (f) {
      rows.push(['NAME', 'FSTYPE', 'LABEL', 'UUID', 'MOUNTPOINTS']);
      rows.push(['sda', '', '', '', '']);
      rows.push(['├─sda1', 'vfat', '', '3F2A-91C0', '/boot/efi']);
      rows.push(['└─sda2', 'ext4', '', '6b1f2c0e-4c1d-4c55-9a07-2d8c3c2a1e90', '/']);
      if (usb.inserted) {
        rows.push(['sdz', '', '', '', '']);
        const ps = [...usb.parts].sort((a, b) => a.num - b.num);
        ps.forEach((p, i) => rows.push([(i === ps.length - 1 ? '└─' : '├─') + 'sdz' + p.num, p.fs || '', p.label || '', p.uuid || '', mp(p)]));
      }
    } else {
      rows.push(['NAME', 'MAJ:MIN', 'RM', 'SIZE', 'RO', 'TYPE', 'MOUNTPOINTS']);
      rows.push(['sda', '8:0', '0', '238.5G', '0', 'disk', '']);
      rows.push(['├─sda1', '8:1', '0', '512M', '0', 'part', '/boot/efi']);
      rows.push(['└─sda2', '8:2', '0', '238G', '0', 'part', '/']);
      if (usb.inserted) {
        rows.push(['sdz', '8:208', '1', DISK_SIZE + 'M', '0', 'disk', '']);
        const ps = [...usb.parts].sort((a, b) => a.num - b.num);
        ps.forEach((p, i) => rows.push([(i === ps.length - 1 ? '└─' : '├─') + 'sdz' + p.num, '8:' + (208 + p.num), '1', p.kind === 'e' ? '1K' : this.fmtMiB(p.size), '0', 'part', mp(p)]));
      }
    }
    const w = rows[0].map((_, i) => Math.max(...rows.map(r => r[i].length)));
    return { out: rows.map(r => r.map((c, i) => c.padEnd(w[i])).join(' ').trimEnd()).join('\n') + '\n' };
  },
  blkid(args, priv) {
    if (!priv) return NEED_ROOT('blkid');
    const lines = ['/dev/sda1: UUID="3F2A-91C0" TYPE="vfat" PARTUUID="a1b2c3d4-01"', '/dev/sda2: UUID="6b1f2c0e-4c1d-4c55-9a07-2d8c3c2a1e90" TYPE="ext4" PARTUUID="a1b2c3d4-02"'];
    if (this.st.usb.inserted) this.st.usb.parts.filter(p => p.fs).forEach(p => lines.push(`/dev/sdz${p.num}: ${p.label ? `LABEL="${p.label}" ` : ''}UUID="${p.uuid}" TYPE="${p.fs}" PARTUUID="${this.st.usb.diskId.slice(2)}-0${p.num}"`));
    return { out: lines.join('\n') + '\n' };
  },
  df() {
    const rows = [['Filesystem', 'Size', 'Used', 'Avail', 'Use%', 'Mounted on'], ['/dev/sda2', '234G', '41G', '181G', '19%', '/'], ['/dev/sda1', '511M', '6.1M', '505M', '2%', '/boot/efi']];
    this.st.mounts.forEach(m => { const p = this.partByUid(m.uid); rows.push(['/dev/sdz' + p.num, this.fmtMiB(p.size), p.fs.startsWith('ext') ? '24K' : '16K', this.fmtMiB(p.size - 1), '1%', m.dir]); });
    const w = rows[0].map((_, i) => Math.max(...rows.map(r => r[i].length)));
    return { out: rows.map(r => r.map((c, i) => (i === 0 || i === 5 ? c.padEnd(w[i]) : c.padStart(w[i]))).join(' ')).join('\n') + '\n' };
  },
  findmnt() { return DISK_CMDS.mount.call(this, [], false); },
  mount(args, priv) {
    const st = this.st;
    let type = null; const pos = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-t') type = args[++i];
      else if (args[i] === '-o') i++;
      else pos.push(args[i]);
    }
    if (!pos.length) {
      const usbLines = st.mounts.map(m => {
        const p = this.partByUid(m.uid);
        const opts = p.fs === 'vfat'
          ? `rw,${m.auto ? 'nosuid,nodev,' : ''}relatime,fmask=0022,dmask=0022,codepage=437,iocharset=iso8859-1,shortname=mixed,errors=remount-ro${m.auto ? ',uhelper=udisks2' : ''}`
          : `rw,${m.auto ? 'nosuid,nodev,' : ''}relatime${m.auto ? ',uhelper=udisks2' : ''}`;
        return `/dev/sdz${p.num} on ${m.dir} type ${p.fs} (${opts})`;
      });
      return { out: SYS_MOUNTS.concat(usbLines).join('\n') + '\n' };
    }
    if (pos.length === 1) return { err: `mount: ${pos[0]}: can't find in /etc/fstab.\n`, code: 1 };
    const [devPath, dirArg] = pos;
    const dir = this.abs(dirArg);
    if (!priv) return { err: `mount: ${dir}: must be superuser to use mount.\n`, hint: NEED_ROOT('mount').hint, code: 1 };
    if (/^\/dev\/sda/.test(devPath)) return { err: `mount: ${dir}: ${devPath} already mounted or mount point busy.\n`, hint: L(['/dev/sda is the computer\'s own system disk — not the USB key. The key is /dev/sdz.', '/dev/sda هو قرص النظام الخاص بالحاسوب — وليس مفتاح USB. المفتاح هو /dev/sdz.']), code: 32 };
    const isWhole = devPath === '/dev/sdz' && st.usb.inserted;
    const p = this.findPart(devPath);
    if (!p && !isWhole) return { err: `mount: ${dir}: special device ${devPath} does not exist.\n`, code: 32 };
    if (!st.dirs[dir]) return { err: `mount: ${dir}: mount point does not exist.\n`, hint: L([`Create it first: mkdir ${dir}`, `أنشئه أولًا: mkdir ${dir}`]), code: 32 };
    const wrong = { err: `mount: ${dir}: wrong fs type, bad option, bad superblock on ${devPath}, missing codepage or helper program, or other error.\n`, code: 32 };
    if (isWhole || p.kind === 'e' || !p.fs) {
      return Object.assign(wrong, { hint: isWhole ? L(['Mount a partition (/dev/sdz1…), not the whole disk.', 'ركّب قسمًا (/dev/sdz1…) وليس القرص كاملًا.'])
        : p.kind === 'e' ? L(['An extended partition is only a container: mount its logical partitions (sdz5, sdz6…).', 'القسم الممتد مجرد حاوية: ركّب أقسامه المنطقية (sdz5، sdz6…).'])
        : L(['This partition has no filesystem yet: format it with mkfs first.', 'هذا القسم ليس له نظام ملفات بعد: هيّئه أولًا بـ mkfs.']) });
    }
    if (type && type !== 'auto') {
      const t2 = ['fat', 'vfat', 'msdos'].includes(type) ? 'vfat' : type;
      const ok = t2 === p.fs || (t2 === 'ext4' && p.fs.startsWith('ext')) || (t2 === 'ext3' && p.fs === 'ext3');
      if (!['vfat', 'ext2', 'ext3', 'ext4'].includes(t2)) return { err: `mount: ${dir}: unknown filesystem type '${type}'.\n`, code: 32 };
      if (!ok) return Object.assign(wrong, { hint: L([`This partition contains ${p.fs}, not ${type}. Use -t ${p.fs} or omit -t.`, `هذا القسم يحتوي ${p.fs} وليس ${type}. استعمل -t ${p.fs} أو احذف -t.`]) });
    }
    const already = this.mountOfPart(p);
    if (already) return { err: `mount: ${dir}: ${devPath} already mounted on ${already.dir}.\n`, code: 32 };
    if (this.mountAtDir(dir)) return { err: `mount: ${dir}: ${dir} is already a mount point.\n`, hint: L(['(simulator) unmount it first.', '(المحاكي) افكك تركيبه أولًا.']), code: 32 };
    st.mounts.push({ uid: p.uid, dir, auto: false });
    const hidden = Object.keys(st.dirs[dir]).length;
    return hidden ? { hint: L([`The ${hidden} file(s) that were in ${dir} are now hidden (not deleted) until you unmount.`, `الملفات (${hidden}) التي كانت في ${dir} أصبحت مخفية (وليست محذوفة) حتى تفك التركيب.`]) } : {};
  },
  umount(args, priv) {
    const r = R(); let code = 0;
    if (!args.length) return { err: 'umount: bad usage\nTry \'umount --help\' for more information.\n', code: 1 };
    for (const x of args) {
      const st = this.st;
      let m = null;
      const p = this.findPart(x);
      if (p) m = this.mountOfPart(p);
      else m = this.mountAtDir(this.abs(x));
      if (!priv) { r.e(`umount: ${x}: must be superuser to unmount.\n`); code = 1; continue; }
      if (!m) {
        if (/^\/dev\/sda/.test(x)) { r.e(`umount: ${x}: target is busy.\n`); code = 32; continue; }
        r.e(p || st.dirs[this.abs(x)] ? `umount: ${x}: not mounted.\n` : `umount: ${x}: no mount point specified.\n`); code = 32; continue;
      }
      if (st.cwd === m.dir || st.cwd.startsWith(m.dir + '/')) {
        r.e(`umount: ${m.dir}: target is busy.\n`);
        r.e(L(['  -> your shell is inside this folder. Run cd ~ then try again.\n', '  -> الـ shell موجود داخل هذا المجلد. نفّذ cd ~ ثم أعد المحاولة.\n']));
        code = 32; continue;
      }
      st.mounts.splice(st.mounts.indexOf(m), 1);
    }
    return r.done(code);
  },
  fdisk(args, priv) {
    if (!priv) return NEED_ROOT('fdisk');
    if (args.includes('-l')) {
      const blocks = [`Disk /dev/sda: 238.47 GiB, 256060514304 bytes, 500118192 sectors\nDisk model: SYSTEM SSD 256GB\nUnits: sectors of 1 * 512 = 512 bytes\nSector size (logical/physical): 512 bytes / 512 bytes\nI/O size (minimum/optimal): 512 bytes / 512 bytes\nDisklabel type: gpt\nDisk identifier: 9E4B2D1A-7C3F-4E21-8F0B-3A6D5C1E2F10\n\nDevice       Start       End   Sectors   Size Type\n/dev/sda1     2048   1050623   1048576   512M EFI System\n/dev/sda2  1050624 500117503 499066880   238G Linux filesystem`];
      if (this.st.usb.inserted) blocks.push(this.fdiskHeader(this.st.usb.parts));
      return { out: blocks.join('\n\n\n') + '\n' };
    }
    const dev = args.find(a => !a.startsWith('-'));
    if (!dev) return { err: 'fdisk: bad usage\n', code: 1 };
    if (/^\/dev\/sda/.test(dev)) return { err: L(['⛔ SIMULATOR SAFETY: /dev/sda is the computer\'s system disk. Repartitioning it would destroy the operating system. The USB key is /dev/sdz.\n', '⛔ أمان المحاكي: /dev/sda هو قرص نظام الحاسوب. إعادة تقسيمه تدمّر نظام التشغيل. مفتاح USB هو /dev/sdz.\n']), code: 1 };
    if (/^\/dev\/sdz\d+$/.test(dev)) return { err: `fdisk: ${dev}: give the WHOLE disk (/dev/sdz), not a partition.\n`, code: 1 };
    if (dev !== '/dev/sdz' || !this.st.usb.inserted) return { err: `fdisk: cannot open ${dev}: No such file or directory\n`, code: 1 };
    return { fdiskStart: true };
  },
  mkfs(args, priv, cmd) {
    const st = this.st;
    let type = cmd.includes('.') ? cmd.split('.')[1] : (cmd === 'mke2fs' ? 'ext2' : null), label = null;
    const pos = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '-t') type = args[++i];
      else if (a === '-L' || a === '-n') label = args[++i];
      else if (a === '-F') i++;
      else if (a.startsWith('-')) { /* ignore other options */ }
      else pos.push(a);
    }
    if (!type) type = 'ext2';
    if (type === 'fat' || type === 'msdos') type = 'vfat';
    if (!['ext2', 'ext3', 'ext4', 'vfat'].includes(type)) return { err: `mkfs: failed to execute mkfs.${type}: No such file or directory\n`, code: 1 };
    const dev = pos[0];
    const tool = type === 'vfat' ? 'mkfs.fat' : 'mke2fs';
    if (!dev) return { err: 'Usage: mkfs [options] [-t <type>] [fs-options] <device> [<size>]\n', code: 1 };
    if (/^\/dev\/sda/.test(dev)) return { err: L([`⛔ SIMULATOR SAFETY: ${dev} is the computer's system disk. On a real machine this command would erase your operating system and all your files. The USB key is /dev/sdz.\n`, `⛔ أمان المحاكي: ${dev} هو قرص نظام الحاسوب. على جهاز حقيقي كان هذا الأمر سيمحو نظام التشغيل وكل ملفاتك. مفتاح USB هو /dev/sdz.\n`]), code: 1 };
    if (!priv) return NEED_ROOT(cmd);
    if (dev === '/dev/sdz' && st.usb.inserted) return { err: L(['(simulator) /dev/sdz is the WHOLE disk: formatting it would erase the partition table. Format a partition such as /dev/sdz1.\n', '(المحاكي) /dev/sdz هو القرص كاملًا: تهيئته تمحو جدول الأقسام. هيّئ قسمًا مثل /dev/sdz1.\n']), code: 1 };
    const p = this.findPart(dev);
    if (!p) return { err: type === 'vfat' ? `mkfs.fat: unable to open ${dev}: No such file or directory\n` : `The file ${dev} does not exist and no size was specified.\n`, code: 1 };
    if (p.kind === 'e') return { err: L([`(simulator) ${dev} is an EXTENDED partition: only a container. Format its logical partitions (sdz5, sdz6…).\n`, `(المحاكي) ${dev} قسم ممتد: مجرد حاوية. هيّئ أقسامه المنطقية (sdz5، sdz6…).\n`]), code: 1 };
    const m = this.mountOfPart(p);
    if (m) {
      return type === 'vfat'
        ? { err: `mkfs.fat 4.2 (simulated)\nmkfs.fat: ${dev} contains a mounted filesystem.\n`, hint: L(['A mounted filesystem is in use: umount it first.', 'نظام الملفات المركّب قيد الاستعمال: افكك تركيبه أولًا.']), code: 1 }
        : { err: `mke2fs 1.47.0 (simulated)\n${dev} is mounted; will not make a filesystem here!\n`, hint: L(['A mounted filesystem is in use: umount it first.', 'نظام الملفات المركّب قيد الاستعمال: افكك تركيبه أولًا.']), code: 1 };
    }
    const r = R();
    let warn = '';
    if (label && type !== 'vfat' && label.length > 16) { label = label.slice(0, 16); warn = `Warning: label too long; will be truncated to '${label}'\n\n`; }
    if (label && type === 'vfat' && label.length > 11) { label = label.slice(0, 11); warn = `mkfs.fat: Warning: label too long; will be truncated to '${label}'\n`; }
    if (label && type === 'vfat' && label !== label.toUpperCase()) warn += 'mkfs.fat: Warning: lowercase labels might not work properly on some systems\n';
    if (type === 'vfat') {
      r.o(`mkfs.fat 4.2 (simulated)\n${warn}`);
      Object.assign(p, { fs: 'vfat', label: label || '', uuid: randHex(4).toUpperCase() + '-' + randHex(4).toUpperCase(), journal: 0, files: {} });
    } else {
      const bs = p.size >= 512 ? 4096 : 1024;
      const blocks = Math.floor(p.size * 1048576 / bs);
      const inodes = Math.floor(p.size * 1048576 / 16384);
      const jb = blocks < 2048 ? 0 : blocks < 32768 ? 1024 : blocks < 262144 ? 4096 : 8192;
      if (p.fs) r.o(`${dev} contains a ${p.fs} file system${p.label ? ` labelled '${p.label}'` : ''}\nProceed anyway? (y,N) y    [simulator answered y]\n`);
      r.o(`mke2fs 1.47.0 (simulated)\n${warn}Creating filesystem with ${blocks} ${bs / 1024}k blocks and ${inodes} inodes\n`);
      const uuid = `${randHex(8)}-${randHex(4)}-${randHex(4)}-${randHex(4)}-${randHex(12)}`;
      r.o(`Filesystem UUID: ${uuid}\nSuperblock backups stored on blocks:\n\t${bs === 4096 ? '32768, 98304, 163840, 229376' : '8193, 24577, 40961, 57345, 73729'}\n\nAllocating group tables: done\nWriting inode tables: done\n`);
      if (type !== 'ext2') r.o(`Creating journal (${jb} blocks): done\n`);
      r.o('Writing superblocks and filesystem accounting information: done\n');
      Object.assign(p, { fs: type, label: label || '', uuid, journal: type === 'ext2' ? 0 : jb * bs / 1048576, blocks, bs, inodes, files: {} });
    }
    if (p.id === '5') p.id = '83';
    return r.done(0);
  },
  dumpe2fs(args, priv) {
    const dev = args.find(a => !a.startsWith('-'));
    if (!dev) return { err: 'Usage: dumpe2fs [-bfghimxV] [-o superblock=<num>] [-o blocksize=<num>] device\n', code: 1 };
    if (!priv) return { err: `dumpe2fs 1.47.0 (simulated)\ndumpe2fs: Permission denied while trying to open ${dev}\nCouldn't find valid filesystem superblock.\n`, hint: NEED_ROOT('dumpe2fs').hint, code: 1 };
    const p = this.findPart(dev);
    if (!p) return { err: `dumpe2fs 1.47.0 (simulated)\ndumpe2fs: No such file or directory while trying to open ${dev}\nCouldn't find valid filesystem superblock.\n`, code: 1 };
    if (!p.fs || !p.fs.startsWith('ext')) {
      return { err: `dumpe2fs 1.47.0 (simulated)\ndumpe2fs: Bad magic number in super-block while trying to open ${dev}\nCouldn't find valid filesystem superblock.\n${p.fs ? `${dev} contains a ${p.fs} file system${p.label ? ` labelled '${p.label}'` : ''}\n` : ''}`,
               hint: L(['dumpe2fs only understands ext2/ext3/ext4 filesystems.', 'dumpe2fs لا يفهم إلا أنظمة ext2/ext3/ext4.']), code: 1 };
    }
    const m = this.mountOfPart(p);
    const feats = (p.fs !== 'ext2' ? 'has_journal ' : '') + 'ext_attr resize_inode dir_index filetype sparse_super large_file' + (p.fs === 'ext4' ? ' extent 64bit flex_bg huge_file dir_nlink extra_isize metadata_csum' : '');
    let s = `dumpe2fs 1.47.0 (simulated)
Filesystem volume name:   ${p.label || '<none>'}
Last mounted on:          ${m ? m.dir : '<not available>'}
Filesystem UUID:          ${p.uuid}
Filesystem magic number:  0xEF53
Filesystem revision #:    1 (dynamic)
Filesystem features:      ${feats}
Filesystem state:         clean
Errors behavior:          Continue
Filesystem OS type:       Linux
Inode count:              ${p.inodes}
Block count:              ${p.blocks}
Reserved block count:     ${Math.floor(p.blocks * 0.05)}
Free blocks:              ${p.blocks - Math.floor(p.blocks / 30)}
Free inodes:              ${p.inodes - 11}
First block:              ${p.bs === 1024 ? 1 : 0}
Block size:               ${p.bs}
Fragment size:            ${p.bs}
Blocks per group:         ${p.bs * 8}
Inodes per group:         ${Math.floor(p.inodes / Math.max(1, Math.ceil(p.blocks / (p.bs * 8))))}
Mount count:              0
Maximum mount count:      -1
Inode size:               256
Default directory hash:   half_md4
`;
    if (p.fs !== 'ext2') s += `Journal inode:            8
Journal backup:           inode blocks
Journal features:         (none)
Total journal size:       ${p.journal}M
Total journal blocks:     ${p.journal * 1048576 / p.bs}
Journal sequence:         0x00000001
Journal start:            0
`;
    if (!args.includes('-h')) s += `

Group 0: (Blocks ${p.bs === 1024 ? 1 : 0}-${p.bs * 8 - (p.bs === 1024 ? 0 : 1)})
  Primary superblock at ${p.bs === 1024 ? 1 : 0}, Group descriptors at ${p.bs === 1024 ? '2-2' : '1-1'}
  Block bitmap at ${p.bs === 1024 ? 259 : 33}, Inode bitmap at ${p.bs === 1024 ? 260 : 34}
  [... the other block groups are not shown in the simulator ...]
`;
    return { out: s };
  }
};

function createDiskSim(el, opts, key) {
  const st = WIDGET_STATE[key] || (WIDGET_STATE[key] = newDiskState());
  el.innerHTML = `
    <div class="widget-title">💽 ${L(['Virtual USB key simulator', 'محاكي مفتاح USB افتراضي'])} <span class="badge">${L(['safe: nothing real is touched', 'آمن: لا يُلمس أي شيء حقيقي'])}</span></div>
    <div class="disk-wrap"></div>
    <div class="row" style="justify-content:flex-start">
      <button class="btn ghost ins" style="flex:0 0 auto">🔌 ${L(['Insert USB key', 'إدخال مفتاح USB'])}</button>
      <button class="btn ghost rem" style="flex:0 0 auto">⏏️ ${L(['Remove USB key', 'نزع مفتاح USB'])}</button>
      <button class="btn danger rst" style="flex:0 0 auto">↺ ${L(['Reset simulator', 'إعادة ضبط المحاكي'])}</button>
    </div>`;
  const diskWrap = $('.disk-wrap', el);
  const sim = new DiskSim(st, () => drawDisk(diskWrap, st, sim));
  const fdiskSeq = ['sudo -i', 'cd ~', 'umount /dev/sdz1', 'fdisk /dev/sdz', 'o', 'n', 'p', '1', '', '+100M', 't', 'c', 'n', 'e', '2', '', '', 'n', 'l', '', '+100M', 'n', 'l', '', '', 'p', 'w'];
  const groups = [
    { title: ['Part 1 — mount, fdisk -l, mount points', 'الجزء 1 — mount و fdisk -l ونقاط التركيب'], items: ['sudo -i', 'mount', 'lsblk', 'umount /dev/sdz1', 'fdisk -l', 'mkdir /media/usb', 'mount -t vfat /dev/sdz1 /media/usb', 'cal > /media/usb/fich', 'ls -l /media/usb', 'umount /media/usb', 'ls -l /media/usb', 'mkdir /media/usb2', 'mount -t vfat /dev/sdz1 /media/usb2', 'ls -l /media/usb2'] },
    { title: ['Part 2 — ext2, busy target, ext3 + label, dumpe2fs, vfat', 'الجزء 2 — ext2، الهدف المشغول، ext3 + تسمية، dumpe2fs، vfat'], items: ['umount /media/usb2', { label: 'mkfs -t ext2 /dev/sdz1', seq: ['mkfs -t ext2 /dev/sdz1'], risky: true }, 'mount /dev/sdz1 /media/usb2', 'ls -l /media/usb2', 'mount | grep sdz', 'cd /media/usb2', 'umount /media/usb2', 'cd ~', { label: 'mkfs.ext3 -L Ahmed /dev/sdz1', seq: ['mkfs.ext3 -L Ahmed /dev/sdz1'], risky: true }, 'dumpe2fs -h /dev/sdz1 | grep -i "volume name"', 'dumpe2fs -h /dev/sdz1 | grep -i journal', 'mount /dev/sdz1 /media/usb2', 'mkfs -t vfat /dev/sdz1', { label: 'umount + mkfs -t vfat', seq: ['umount /media/usb2', 'mkfs -t vfat /dev/sdz1'], risky: true }] },
    { title: ['Part 3 — fdisk (try the keys yourself, or run the whole session)', 'الجزء 3 — fdisk (جرّب الأحرف بنفسك، أو شغّل الجلسة كاملة)'], items: ['fdisk /dev/sdz', 'm', 'p', 'd', 'n', 'w', 'q', { label: ['▶ Run the whole Part 3 fdisk session', '▶ تشغيل جلسة fdisk كاملة للجزء 3'], seq: fdiskSeq, risky: true },
      'mkfs.vfat -F 32 /dev/sdz1', 'mkfs.ext2 /dev/sdz5', 'mkfs.ext3 /dev/sdz6', 'mkdir /media/fat32 /media/ext2 /media/ext3', 'mount /dev/sdz1 /media/fat32', 'mount /dev/sdz5 /media/ext2', 'mount /dev/sdz6 /media/ext3',
      'touch /media/fat32/fich1 /media/ext2/fich2 /media/ext3/fich3', 'ls /media/fat32 /media/ext2 /media/ext3', 'umount /media/fat32 /media/ext2 /media/ext3', 'mount /dev/sdz5 /media/ext2', 'lsblk -f'] },
    { title: ['Dangerous mistakes (blocked by the simulator)', 'أخطاء خطيرة (يمنعها المحاكي)'], items: [{ label: 'mkfs -t ext2 /dev/sda2', seq: ['mkfs -t ext2 /dev/sda2'], risky: true }, { label: 'fdisk /dev/sda', seq: ['fdisk /dev/sda'], risky: true }] }
  ];
  const term = makeTerminal(el, {
    title: 'sys02 — bash (simulated, virtual disk only)', chips: groups, state: st,
    prompt: () => sim.prompt(), isRoot: () => st.root && !st.fdisk,
    onCommand: (line, t) => sim.exec(line, t)
  });
  if (!st.lines.length) term.print(L(['Simulated machine: /dev/sda = system disk (protected), /dev/sdz = virtual USB key (1000 MiB, FAT32, automatically mounted). Start with: sudo -i   — type help for all commands.',
                                      'جهاز محاكى: /dev/sda = قرص النظام (محميّ)، /dev/sdz = مفتاح USB افتراضي (1000 MiB، FAT32، مركّب تلقائيًا). ابدأ بـ: sudo -i   — اكتب help لكل الأوامر.']), 'hint');
  $('.ins', el).addEventListener('click', () => { sim.insertUsb(term); drawDisk(diskWrap, st, sim); term.refresh(); });
  $('.rem', el).addEventListener('click', () => { sim.removeUsb(term); drawDisk(diskWrap, st, sim); term.refresh(); });
  $('.rst', el).addEventListener('click', () => {
    const fresh = newDiskState();
    Object.keys(fresh).forEach(k => { if (k !== 'lines' && k !== 'hist' && k !== 'hi') st[k] = fresh[k]; });
    term.clear();
    term.print(L(['Simulator reset: the virtual key is FAT32 again.', 'أُعيد ضبط المحاكي: المفتاح الافتراضي عاد FAT32.']), 'hint');
    drawDisk(diskWrap, st, sim); term.refresh();
  });
  drawDisk(diskWrap, st, sim);
}

/* draw the partitions of the virtual key as coloured bars */
function drawDisk(wrap, st, sim) {
  const seg = (p, parentSize) => {
    const m = sim.mountOfPart ? st.mounts.find(mm => mm.uid === p.uid) : null;
    const cls = p.fs ? p.fs : 'nofs';
    const w = (100 * p.size / parentSize).toFixed(2);
    return `<div class="seg ${cls} ${m ? 'mounted' : ''}" style="width:${w}%" title="/dev/sdz${p.num} ${p.size} MiB ${p.fs || ''}">
      <b>sdz${p.num}</b><br>${p.size}M · ${p.fs || L(['no FS', 'بدون نظام'])}${p.label ? '<br>“' + esc(p.label) + '”' : ''}${m ? '<br>📂 ' + esc(m.dir) : ''}</div>`;
  };
  const bar = (parts, pending) => {
    const top = parts.filter(p => p.kind !== 'l').sort((a, b) => a.start - b.start);
    let html = '', cur = 1;
    const free = (size) => `<div class="seg free" style="width:${(100 * size / DISK_SIZE).toFixed(2)}%">${L(['free', 'حر'])}<br>${size}M</div>`;
    top.forEach(p => {
      if (p.start > cur) html += free(p.start - cur);
      if (p.kind === 'e') {
        const logs = parts.filter(l => l.kind === 'l').sort((a, b) => a.start - b.start);
        let inner = '', c2 = p.start;
        logs.forEach(l => {
          if (l.start - 1 > c2) inner += `<div class="seg free" style="width:${(100 * (l.start - 1 - c2) / p.size).toFixed(2)}%"></div>`;
          inner += seg(l, p.size); c2 = l.start + l.size;
        });
        if (p.start + p.size - c2 > 1) inner += `<div class="seg free" style="width:${(100 * (p.start + p.size - c2) / p.size).toFixed(2)}%">${p.start + p.size - c2}M</div>`;
        html += `<div class="seg ext" style="width:${(100 * p.size / DISK_SIZE).toFixed(2)}%"><span class="ext-title">sdz${p.num} ext.</span>${inner}</div>`;
      } else html += seg(p, DISK_SIZE);
      cur = p.start + p.size;
    });
    if (DISK_SIZE > cur) html += free(DISK_SIZE - cur);
    return `<div class="disk-bar ${pending ? 'pending' : ''}">${html}</div>`;
  };
  let html = `<div class="disk-label">/dev/sda · 238.5 GiB <span class="tag sys">${L(['system disk — protected', 'قرص النظام — محميّ'])}</span></div>`;
  if (!st.usb.inserted) {
    html += `<div class="disk-label">/dev/sdz <span class="tag">${L(['USB key removed', 'مفتاح USB منزوع'])}</span></div>`;
  } else {
    html += `<div class="disk-label">/dev/sdz · ${DISK_SIZE} MiB · Virtual USB <span class="tag">${L(['written on disk', 'مكتوب على القرص'])}</span></div>` + bar(st.usb.parts, false);
    if (st.fdisk) html += `<div class="disk-label">fdisk · <span class="tag unsaved">${L(['pending changes — not written until w', 'تغييرات معلّقة — لا تُكتب قبل w'])}</span></div>` + bar(st.fdisk.work, true);
  }
  html += `<div class="disk-legend"><span><i style="background:#2563eb"></i>vfat</span><span><i style="background:#0d9488"></i>ext2</span><span><i style="background:#7c3aed"></i>ext3</span><span><i style="background:#64748b"></i>${L(['no filesystem', 'بدون نظام ملفات'])}</span><span><i style="background:#f59e0b"></i>${L(['extended', 'ممتد'])}</span><span><i style="background:#22c55e"></i>${L(['green line = mounted', 'خط أخضر = مركَّب'])}</span></div>`;
  wrap.innerHTML = html;
}

/* ---------------------------------------------------------------------
   8. START-UP: language, theme, menu, routing
   --------------------------------------------------------------------- */
function applyLanguage(lang) {
  LANG = lang === 'ar' ? 'ar' : 'en';
  store.set('sys02-lang', LANG);
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  $('#search').placeholder = L(UI.search);
  $('#langBtn').textContent = L(UI.langBtn);
  $('#footer').textContent = L(UI.footer);
  updateThemeButton();
  buildSearchIndex();
  const y = window.scrollY;
  currentLesson = null;
  route();
  window.scrollTo({ top: y });
}

function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#themeBtn').textContent = dark ? '☀️' : '🌙';
  $('#themeBtn').title = L(dark ? UI.light : UI.dark);
}

function init() {
  // theme: saved choice, otherwise the system preference
  // optional URL parameters: index.html?lang=ar&theme=dark
  const params = new URLSearchParams(location.search);
  const savedTheme = params.get('theme') || store.get('sys02-theme', null);
  const theme = savedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('sys02-theme', next);
    updateThemeButton();
  });
  $('#langBtn').addEventListener('click', () => applyLanguage(LANG === 'en' ? 'ar' : 'en'));
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $('#overlay').addEventListener('click', () => document.body.classList.remove('menu-open'));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('menu-open'); });
  const toTop = $('#toTop');
  window.addEventListener('scroll', () => toTop.classList.toggle('show', window.scrollY > 600), { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('hashchange', route);
  initSearch();
  applyLanguage(params.get('lang') || store.get('sys02-lang', 'en'));
}

document.addEventListener('DOMContentLoaded', init);
