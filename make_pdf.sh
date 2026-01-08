## setup:

## create directory and download msmb html files:
dir=/home/mahlon/msmb_convert/
mkdir -p ${dir} ; cd ${dir}
mv -v ${dir}/pdf-overrides.css ${dir}/book/
wget https://www.huber.embl.de/msmb/msmb.tar.gz
gunzip msmb.tar.gz
tar -xf msmb.tar

## should contain chapter html files, like '00-chap.html':
cd ${dir}/book ; ls -alh

## install nodejs, puppeteer, and playwright:
sudo dnf install nodejs 
npm install puppeteer
npm install playwright


## loop over html files to produce pdfs:
for f in ??-chap.html; do
    out="${f%.html}.pdf"
    echo ${out}
    ## set directory appropriately below with absolute path:
    node ../render_final.mjs file://${dir}/book/${f}
    ## rename pdf output:
    mv -v pw_out.pdf ${out} 
done

## bind all chapter pdfs into a single file:
pdftk 00-chap.pdf \
      01-chap.pdf \
      02-chap.pdf \
      03-chap.pdf \
      04-chap.pdf \
      05-chap.pdf \
      06-chap.pdf \
      07-chap.pdf \
      08-chap.pdf \
      09-chap.pdf \
      10-chap.pdf \
      11-chap.pdf \
      12-chap.pdf \
      13-chap.pdf \
      14-chap.pdf \
      15-chap.pdf \
      16-chap.pdf \
      cat output msmb.pdf

