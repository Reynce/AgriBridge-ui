<template>
<div class="min-h-screen bg-steam-dark">
    <div class="mx-auto max-w-7xl px-4">
    <!-- 顶部用户信息 -->
    <div class="flex items-center py-4 gap-4">
        <div class="w-16 h-16 rounded-lg overflow-hidden">
        <img :src="avatarUrl" alt="用户头像" class="w-full h-full object-cover"/>
        </div>
        <h1 class="text-white text-2xl">{{ wishlistTitle }}</h1>
    </div>

        <div class="flex gap-4">
        <el-dropdown>
            <button class="bg-steam-button px-4 py-2 text-sm text-white !rounded-button whitespace-nowrap">
            排序状态：{{ currentSort }} <el-icon class="ml-1"><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
            <el-dropdown-menu>
                <el-dropdown-item @click="handleSort('price')">按价格</el-dropdown-item>
                <el-dropdown-item @click="handleSort('date')">按日期</el-dropdown-item>
                <el-dropdown-item @click="handleSort('name')">按名称</el-dropdown-item>
            </el-dropdown-menu>
            </template>
        </el-dropdown>
        </div>
    </div>

    <!-- 游戏列表 -->
    <div class="space-y-2">
        <div v-for="(game, index) in games" :key="game.combinedId" 
        class="bg-steam-card p-4 rounded flex gap-4 group hover:transform hover:-translate-y-1 transition-transform duration-200">
        <div class="flex-none w-[184px] h-[69px] relative">
            <span class="absolute left-0 top-0 w-8 h-8 bg-steam-dark/80 flex items-center justify-center text-white">
            {{ index + 1 }}
            </span>
            <img :src="game.cover" :alt="game.title" class="w-full h-full object-cover"/>
        </div>
        
        <div class="flex-grow">
            <h3 class="text-xl text-white mb-2">{{ game.title }}</h3>
            <div class="text-gray-400 text-sm mb-2">发售时间: {{ game.releaseDate }}</div>
            <div class="flex gap-2 flex-wrap">
            <span class="px-2 py-1 bg-steam-tag text-sm text-gray-300 rounded">
                {{ game.category }}
            </span>
            </div>
        </div>

        <div class="flex-none flex flex-col items-end justify-between">
            <div v-if="game.price" class="text-white text-lg">¥{{ game.price }}</div>
            <button 
            :class="[
                'px-4 py-2 text-sm text-white !rounded-button whitespace-nowrap',
                game.inLibrary ? 'bg-green-600' : 'bg-blue-500'
            ]"
            @click="game.inLibrary ? $router.push('/my-games') : handleAddToCart(game)"
            >
            {{ game.inLibrary ? '已购买' : '添加到购物车' }}
            </button>
            <!-- 移除愿望单按钮 -->
            <span
              class="text-blue-400 cursor-pointer mt-2 hover:underline"
              @click="handleRemoveWish(Number(game.combinedId.replace(/^.*?_/, '')))"
            >
              移除
            </span>
        </div>
        </div>
    </div>
    </div>
</div>
</template>
  
<script lang="ts" setup>
import { ref, onMounted} from 'vue';
import { Search, ArrowDown } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/userStore';
import { getUserWish, deleteUserWish } from '@api/wishApi';
import { addToCart } from '@api/cartApi';
import { ElMessage } from 'element-plus';

const userStore = useUserStore();
const userInfo = userStore.userInfo;
const avatarUrl = userInfo.avatar;
const wishlistTitle = `${userInfo.username} 的愿望单`;
const searchQuery = ref('');
const currentSort = ref('您的排序');

// 假数据，实际数据由onMounted动态获取
const games = ref([
    {
    combinedId: '',
    title: '',
    releaseDate: '',
    category: '',
    price: '',
    inLibrary: false,
    cover: ''
    }
]);

const handleSort = (type: string) => {
    switch(type) {
        case 'price':
        currentSort.value = '按价格';
        break;
        case 'date':
        currentSort.value = '按日期';
        break;
        case 'name':
        currentSort.value = '按名称';
        break;
    }
};

const handleAddToCart = async (game: any) => {
  const productId = Number(game.combinedId.split('_')[1]);
  const res = await addToCart(productId, 1);
  if(res.data.success === true){
    ElMessage.success('已加入购物车');
  }else{
    ElMessage.error(res.data.errorMsg || '添加购物车失败');
  }
};

const loadWish = async () => {
    const res = await getUserWish()
    // console.log(res.data)
    if(res.data.success === false){
        ElMessage.error('获取愿望单失败')
        return  
    }
    games.value = res.data.data;
}

const handleRemoveWish = async (wishId: number) => {
    const res = await deleteUserWish(wishId)
    if(res.data.success === true){
        ElMessage.success('移除成功')
        loadWish()
    }else{
        ElMessage.error('移除失败')
    }
}


onMounted(async () => {
    loadWish()
})
</script>

<style scoped>
.bg-steam-dark {
background-color: #1B2838;
}

.bg-steam-card {
background-color: rgba(32, 55, 82, 0.8);
}

.bg-steam-button {
background-color: rgba(103, 193, 245, 0.2);
}

.bg-steam-tag {
background-color: rgba(103, 193, 245, 0.1);
}

.bg-steam-input {
background-color: rgba(103, 193, 245, 0.1);
}
</style>

