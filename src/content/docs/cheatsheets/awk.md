---
title: awk
description: Print columns, filter lines, and count matches with awk.
---

`awk` reads text line by line and splits each line into fields. The examples use a small file called `employee.txt`.

## Printing all line

To display all lines in a file, use awk with the print $0 action, where $0 represents the entire line:

```bash
awk '{print $0}' employee.txt
```
output:
```
Name Postition Department
Anto manager accounting
Budi manager finance
Cecil manager HR
Dinda assistant marketing
Eko supervisor IT
Farah hr_officer HR
Gita senior_analyst finance
```

## Printing specific columns

Extract specific columns (fields) using $1, $2, etc., where numbers correspond to field positions. Use \t for tab-separated output:

```bash
awk '{print $1 "\t" $3}' employee.txt
```

output:
```
Name    Department
Anto    accounting
Budi    finance
Cecil   HR
Dinda   marketing
Eko     IT
Farah   HR
Gita    finance
```

## Printing all lines that match specific pattern

Filter lines that contain a specific pattern using a regular expression:

```bash
awk '/finance/ {print $0}' employee.txt
```
output:
```
Budi manager finance
Gita senior_analyst finance
```

## Count and print matched pattern

Count the number of lines matching a pattern and display the total:

```bash
awk '/m/{++total} END {print "Total matched = ", total}' employee.txt
```

output:
```
Total matched =  5
```

before count ( for clarity )
```bash
$ awk '/m/ {print $0}' employee.txt
Name Postition Department
Anto manager accounting
Budi manager finance
Cecil manager HR
Dinda assistant marketing
```

## Saving output from AWK to different file

Redirect output to a new file using the > operator. For example, filter lines containing the letter "o":

```bash
awk '/o/ {print $0}' employee.txt > output.txt
```

output:
```bash
$ cat output.txt
Name Postition Department
Anto manager accounting
Eko supervisor IT
Farah hr_officer HR
Gita senior_analyst finance
```

## Useful flags
- `-F`: sets the field separator, for example `awk -F"," '{print $1}' data.csv`
- `-f`: reads the awk program from a file, for example `awk -f report.awk data.csv`
- `{}`: holds the actions to run when a pattern matches

## Additional notes
- `NR`: the current line number
- `NF`: the number of fields in the current line
- `awk '{print NR ": " $0}' employee.txt` adds a line number to each line
