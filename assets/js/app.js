const cl = console.log;

const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const COMMENTS_URL = `${BASE_URL}/comments.json`

const commentform = document.getElementById('commentform');
const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');
const postIdControl = document.getElementById('postId');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const commentContainer = document.getElementById('commentContainer');
const spinner = document.getElementById('spinner');


let commentArr = [];

function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


function makeApiCall(method,api_url,body=null){
    spinner.classList.remove('d-none')
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()

        xhr.open(method,api_url)

        xhr.send(body? JSON.stringify(body):null)

        xhr.onload = function(){
            if(xhr.status>=200 && xhr.status<=299){
                let res = JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }
        }
        xhr.onerror = function(){
            reject(xhr)
        }
    })
};

function createposts(arr){
    let result = ''
    arr.forEach(c => {
        result+=`
        <div class="col-md-4 mb-3" id='${c.id}'>
					<div class="card h-100">
						<div class="card-header">
							<h3>${c.name}</h3>
						</div>

						<div class="card-body">
							<p>${c.body}</p>

                            <hr>

							<h6 class='bg-warning p-2'>${c.email}</h6>
						</div>

						<div class="card-footer  d-flex justify-content-between">
                            <button onclick='onEdit(this)' class="btn btn-outline-primary btn-sm">Edit</button>
                            <button onclick='onDelete(this)' class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
					</div>
		</div>
        `
    });
    commentContainer.innerHTML = result;
}


function fetchpost(){
    makeApiCall('GET',COMMENTS_URL,null)
    .then(res=>{
        for (const key in res) {
           res[key].id = key
           commentArr.unshift(res[key])
        }
        createposts(commentArr);
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};
fetchpost();


function onsubmitComment(eve){
    eve.preventDefault();

    let new_obj = {
        name: nameControl.value,
        body:bodyControl.value,
        postId : postIdControl.value,
        email: emailControl.value
    }

    makeApiCall("POST",COMMENTS_URL,new_obj)
    .then(res=>{
        new_obj.id = res.name
        singelepostscrate(new_obj)
        commentform.reset()
        snackbar(`comment with id ${new_obj.id} is created successfully..`,'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function singelepostscrate(obj){
    let col = document.createElement('div')
    col.className = "col-md-4 mb-3"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
		<div class="card-header">
			<h3>${obj.name}</h3>
		</div>

		<div class="card-body">
			<p>${obj.body}</p>

            <hr>

			<h6 class='bg-warning p-2'>${obj.email}</h6>
		</div>

		<div class="card-footer  d-flex justify-content-between">
            <button onclick='onEdit(this)' class="btn btn-outline-primary btn-sm">Edit</button>
            <button onclick='onDelete(this)' class="btn btn-outline-danger btn-sm">Delete</button>
        </div>
	</div>
    `
    commentContainer.prepend(col)
}


function onEdit(eve){
    let edit_id = eve.closest('.col-md-4').id
    localStorage.setItem('edit_id',edit_id)

    let edit_url = `${BASE_URL}/comments/${edit_id}.json`

    makeApiCall('GET',edit_url,null)
    .then(res=>{
        nameControl.value = res.name;
        emailControl.value = res.email;
        bodyControl.value = res.body;
        postIdControl.value = res.postId;

        commentform.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function oncommentupd(){
    let update_id = localStorage.getItem('edit_id')

    let update_url = `${BASE_URL}/comments/${update_id}.json`

    let update_obj = {
        name: nameControl.value,
        body:bodyControl.value,
        postId : postIdControl.value,
        email: emailControl.value,
        id : update_id
    }

    makeApiCall('PATCH',update_url,update_obj)
    .then(res=>{
        let col = document.getElementById(update_id)
        col.querySelector('.card-header h3').innerText = update_obj.name;
        col.querySelector('.card-body p').innerText = update_obj.body;
        col.querySelector('.card-body h6').innerText = update_obj.email;

        col.scrollIntoView({
            behavior:'smooth',
            block:'center'
        })

        addBtn.classList.remove('d-none');
        updateBtn.classList.add('d-none');
        commentform.reset()
        snackbar(`comment with id ${update_id} is updated successfully...`,'success');
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function onDelete(eve){
    Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    }).then((result) => {
    if (result.isConfirmed) {
         let delete_id = eve.closest('.col-md-4').id

        let delete_url = `${BASE_URL}/comments/${delete_id}.json`

        makeApiCall('DELETE',delete_url,null)
        .then(res=>{
            eve.closest('.col-md-4').remove()
            snackbar(`Comment with ID ${delete_id} deleted successfully!`, 'success');
        })
        .catch(err=>{
            snackbar(err,'error')
        })
        .finally(()=>{
            spinner.classList.add('d-none')
        })
    }
    });
};






commentform.addEventListener('submit',onsubmitComment);
updateBtn.addEventListener('click',oncommentupd);